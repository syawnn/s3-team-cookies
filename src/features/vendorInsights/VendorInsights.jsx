//Feature: vendor insights
//Owner: 2415896

import { useEffect, useMemo, useState } from 'react';
import { useCart } from '../../hooks/useCart.js';
import {subscribeToVendorOrdersById} 
from './insightsServices.js';
import {computeVendorInsights} 
from './insightsServices.js';
import { useInsightLabels } from './useInsightLabels.js';

function VendorInsights({ vendorId, vendorName}) {
    const {orders: localOrders = []} = useCart()
    const [firestoreOrders, setFirestoreOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const labels = useInsightLabels()
    const [fromCache, setFromCache] = useState(false)

    useEffect(() => {
        setLoading(true)
        setError('')
        const unsubscribe = subscribeToVendorOrdersById(vendorId,
            (data, meta) => { 
                setFirestoreOrders(data)
                setFromCache(meta?.fromCache ?? false)
                setLoading(false)
            },
            (err) => {
                //Read orders from localStorage if Firestore rules are not set yet.
                console.warn('VendorInsights Firestore read:', err.message)
                setError(err.message)
                setLoading(false)
            }
        )
        return () => unsubscribe()
    }, [vendorId])

    //combine firestore orders and localStorage orders so testing does not break
    const combineOrders = useMemo(() => {
    if (firestoreOrders.length > 0) return firestoreOrders
    return localOrders
    }, [firestoreOrders, localOrders])

    const insights = useMemo(() =>
    computeVendorInsights(combineOrders, vendorId),
    [combineOrders, vendorId])

    const maxSold = insights.bestSellers[0]?.qtySold || 1
    const maxHourCount = insights.busyHours[0]?.count || 1

    return (
        <div className="card"
        style={{
            maxWidth: '680px',
            width: '100%',
            boxSizing: 'border-box',
            padding: '1rem 1.25rem',
            margin: '1rem 0 1.5rem',
            borderLeft: '4px solid var(--green)',
            overflow: 'hidden',
        }}>
        {/*Header*/}
        <div style={{
            display: 'flex',
            justifyContent:'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
            marginBottom: '0.75rem',
        }}
        >
        <div>
            <span className="tag">{labels.badge || 'Vendor Only · Insights'}</span>
            <h3 style={{ margin:'0.2rem 0 0', fontSize: '1.05rem'}}>
                {vendorName} - Sales &amp; Busy Hours
            </h3>
        </div>
        {loading && <span className="muted">Syncing orders...</span>}
        </div>
        {fromCache && (
          <p className="cache-note" style={{ fontSize: '0.8rem', margin: '0 0 0.75rem' }}>
            Saved copy from your last visit.
          </p>
        )}

        {/*KPI Summary Row*/}
        <div
        style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: '0.6rem',
            marginBottom:'1rem',
        }}
        >
        <div
        style={{background: 'var(--bg)',
            padding: '0.6rem 0.75rem',
            borderRadius: '8px',
        }}
        >
            <p className="muted" style={{ fontSize: '0.8rem' }}>{labels.totalOrders || 'Total Orders'}</p>
            <p style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>
                {insights.totalOrders}
            </p>
        </div>

        <div style={{ background: 'var(--bg)',
            padding: '0.6rem 0.75rem',
            borderRadius: '8px'
        }}
        >
            <p className="muted" style={{ fontSize: '0.8rem' }}>{labels.totalRevenue || 'Total Revenue'}</p>
            <p style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: 'var(--green)' }}>
                RM {insights.totalRevenue.toFixed(2)}
            </p>
        </div>

        <div style={{ background: 'var(--bg)',
            padding: '0.6rem 0.75rem',
            borderRadius: '8px',
        }}
        >
            <p className="muted" style={{ fontSize: '0.8rem', margin: '0 0 0.2rem' }}>{labels.avgOrderValue || 'Avg Order Value'}</p>
            <p style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>
                RM {insights.avgOrderValue.toFixed(2)}
            </p>
        </div>
        </div>

        {insights.totalOrders === 0 ? (
            <p className="muted">
              {labels.emptyState || `No orders recorded for ${vendorName} yet. 
              Once students place orders, your top-selling dishes and peak pickup hours will appear here.`}
            </p>
        ) : (
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '1.25rem',
            }}
            >
            {/* Best Sellers */}
            <div>
            <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.9rem' }}>
              Best-Selling Items
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.6rem' }}>
              {insights.bestSellers.map((item, idx) => {
                const widthPct = Math.round((item.qtySold / maxSold) * 100)
                return (
                  <li key={item.name}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        fontSize: '0.88rem',
                        marginBottom: '0.2rem',
                      }}
                    >
                      <span>
                        <strong>#{idx + 1}</strong> {item.name}
                      </span>
                      <span className="muted">
                        {item.qtySold} sold · RM {item.revenue.toFixed(2)}
                      </span>
                    </div>
                    <div
                      style={{
                        height: '8px',
                        background: 'var(--green-light)',
                        borderRadius: '999px',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${widthPct}%`,
                          height: '100%',
                          background: 'var(--green)',
                          borderRadius: '999px',
                        }}
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Busy Hours */}
          <div>
            <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.9rem' }}>
              Busy Pickup Hours
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.6rem' }}>
              {insights.busyHours.map((entry) => {
                const widthPct = Math.round((entry.count / maxHourCount) * 100)
                const isPeak = entry.count === maxHourCount
                return (
                  <li key={entry.slot}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        fontSize: '0.88rem',
                        marginBottom: '0.2rem',
                      }}
                    >
                      <span>
                        {entry.slot}{' '}
                        {isPeak && (
                          <span
                            style={{
                              background: '#fef3c7',
                              color: '#92400e',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              padding: '1px 6px',
                              borderRadius: '999px',
                              marginLeft: '4px',
                            }}
                          >
                            Peak
                          </span>
                        )}
                      </span>
                      <span className="muted">
                        {entry.count} {entry.count === 1 ? 'order' : 'orders'}
                      </span>
                    </div>
                    <div
                      style={{
                        height: '8px',
                        background: 'var(--green-light)',
                        borderRadius: '999px',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${widthPct}%`,
                          height: '100%',
                          background: isPeak ? '#d97706' : 'var(--green)',
                          borderRadius: '999px',
                        }}
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      )}

      {error && (
        <p className="muted" style={{ fontSize: '0.78rem', marginTop: '0.75rem' }}>
          Showing local order cache (Firestore note: {error})
        </p>
      )}
    </div>
    )
}

export default VendorInsights