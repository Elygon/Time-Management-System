import TimeLog from '../models/timeLog'
import Task from '../models/task'

// Format minutes into 'X h Y min'
export const formatTime = (totalMinutes: number): string => {
    const h = Math.floor(totalMinutes / 60)
    const m = Math.round(totalMinutes % 60)
    if (h === 0) return `${m} min`
    if (m === 0) return `${h} h`
    return `${h} h ${m} min`
}

// Generate the 7-day chart & calculate total minutes
export const get7Days = async (userId: string) => {
    const now = new Date()
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const sevenDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0)
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999)

    const logs = await TimeLog.find({
        userId,
        status: 'completed',
        startAt: { $gte: sevenDaysAgo, $lte: endOfToday }
    })

    let totalMinutes = 0
    const chart = []

    for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
        const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0)
        const dayEnd = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999)

        const dayMinutes = logs
        .filter(l => l.startAt && new Date(l.startAt) >= dayStart && new Date(l.startAt) <= dayEnd)
        .reduce((acc, l) => acc + (l.duration  || 0), 0)

        totalMinutes += dayMinutes

        chart.push({
            day: dayNames[d.getDay()],
            date: d.toISOString().split('T')[0],
            minutes: dayMinutes
        })
    }

    return { totalMinutes, formatted: formatTime(totalMinutes), chart }
}

// Generate Today's Progress (planned vs actual) and Task Stats (done vs missed)
export const getTodayReportStats = async (userId: string) => {
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0)
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999)

    // 1. Fetch today's tasks
    const tasks = await Task.find({
        userId,
        deletedAt: { $exists: false },
        $or: [
            { startAt: { $gte: startOfToday, $lte: endOfToday } },
            { dueAt: { $gte: startOfToday, $lte: endOfToday } }
        ]
    })

    // Planned minutes
    let plannedMinutes = 0
    tasks.forEach(t => {
        if (t.duration && t.duration > 0) {
            plannedMinutes += t.duration
        } else if (t.startAt && t.dueAt) {
            const diff = (new Date(t.dueAt).getTime() - new Date(t.startAt).getTime()) / (60 * 1000)
            if (diff > 0) plannedMinutes += Math.round(diff)
        }
    })

    // 2. Fetch today's actual completed time logs
    const todayLogs = await TimeLog.find({
        userId,
        status: 'completed',
        startAt: { $gte: startOfToday, $lte: endOfToday }
    })
    const actualMinutes = todayLogs.reduce((acc,l) => acc + (l.duration || 0), 0)

    // 3. Tasks Done vs Missed
    const tasksDone = tasks.filter(t => t.status === 'completed').length
    const tasksMissed = tasks.filter(t => t.status !== 'completed' && t.dueAt && new Date(t.dueAt) < now).length

    return {
        todayProgress :{
            plannedMinutes,
            plannedFormatted: formatTime(plannedMinutes),
            actualMinutes,
            actualFormatted: formatTime(actualMinutes)
        },
        stats: {
            tasksDone,
            tasksMissed
        }
    }
}