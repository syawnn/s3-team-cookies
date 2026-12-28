//Feature: vendor insights
//Owner: 2415896

import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../../firebase.js'

//Subscribe to all orders that belong to a specific vendorId

export function subscribeToVendorOrdersById(vendorId, onData, onError) {
    if (!vendorId) {
        onData([])
        return () => {}
    }

    const q = query(
        collection(db, 'orders'),
        where('vendorId','==',vendorId)
    )

    return onSnapshot(
        q, 
        {includeMetadataChanges: true },
        (snapshot) => {
            const orders = snapshot.docs.map((d) => ({id: d.id, ...d.data() }))
            onData(orders, {fromCache: snapshot.metadata.fromCache})
        },
        (err) => {
            if (onError) onError(err)
        }
    )
}

/* Compute best-selling items, busy pickup hours, and summary totals
   from an array of orders. */

export function computeVendorInsights( orders = [], vendorId = '') {
    const itemMap = new Map()
    const hourMap = new Map()
    let totalRevenue = 0
    let validOrderCount = 0

    for (const order of orders) {
        //To fetch orders from firestore or local storage
        const rawLines = Array.isArray(order.items)
        ? order.items : Array.isArray(order.lines)
        ? order.lines : []
        
        let orderHasVendorItems = false

        for (const raw of rawLines) {
            const item = raw.item ?? raw
            const lineVendorId = raw.vendorId || item.vendorId || order.vendorId

            //if orders come from local storage across multiple shops, filter to this vendor
            if (vendorId && lineVendorId && lineVendorId !== vendorId) continue
            const name = raw.name || item.name || 'Unnamed item'
            const qty = Number(raw.qty ?? raw.quantity?? 1)
            const price = Number(raw.price ?? item.price ?? 0)

            orderHasVendorItems = true
            totalRevenue += price * qty

            const existing = itemMap.get(name) || {name, qtySold:0, revenue:0}
            existing.qtySold += qty 
            existing.revenue += price * qty
            itemMap.set(name, existing)
        }

        if (!orderHasVendorItems && order.vendorId !== vendorId) continue
        validOrderCount += 1

        //Group busy hours by pickupTime hour (e.g., "12:30" -> "12:00 - 12:59")
        const hourLabel = extractHourSlot(order.pickupTime, order.createdAt)
        hourMap.set(hourLabel, (hourMap.get(hourLabel) || 0) +1)
    }

    const bestSellers = Array.from(itemMap.values())
    .sort((a,b) => b.qtySold - a.qtySold || b.revenue - a.revenue)
    .slice(0,5)

    const busyHours = Array.from(hourMap.entries())
    .map(([slot,count]) => ({slot, count}))
    .sort((a,b) => b.count - a.count || a.slot.localeCompare(b.slot))

    const avgOrderValue = validOrderCount > 0? totalRevenue/validOrderCount : 0

    return {
        totalOrders: validOrderCount,
        totalRevenue,
        avgOrderValue,
        bestSellers,
        busyHours,
    }
   }

   function extractHourSlot(pickupTime, createdAt) {
        if (typeof pickupTime === 'string' && pickupTime.includes(':')){
            const hour = pickupTime.split(':')[0].padStart(2, '0')
            return `${hour}:00 - ${hour}:59`
        }
        if (createdAt?.toDate) {
            const hour = String(createdAt.toDate().getHours()).padStart(2, '0')
            return `${hour}:00 - ${hour}:59`
        }
        return 'Unspecified time'
    }