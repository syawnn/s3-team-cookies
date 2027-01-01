//Feature: vendor insights
//Owner: 2415896

import {useEffect, useState} from 'react'

export function useInsightLabels() {
    const [labels, setLabels] = useState({})

    useEffect(() => {
        fetch('/data/vendor-insights.json')
        .then((res) => res.json())
        .then((data) => setLabels(data.labels || {}))
        .catch(() => setLabels({})) // offline and never loaded before
    }, [])

    return labels
}