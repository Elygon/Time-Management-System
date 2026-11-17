import { Router, Response } from 'express'
const router = Router()

import auth from '../middleware/jwt'
import User from '../models/user'


// VIEW PROFILE
// Returns the logged-in user's name, email and preferences
// Used by: Settings page (to load name + reminder default + theme preference)
router.post('/view', auth, async (req: any, res: Response) => {
    try {
        const user = await User.findById(req.user._id).select('-password')
        if (!user) {
            return res.status(404).json({ status: 'error', msg: 'User not found' })
        }

        return res.status(200).json({
            status: 'ok',
            msg: 'success',
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                preferences: {
                    theme: user.preferences?.theme ?? 'system',
                    timeFormat: user.preferences?.timeFormat ?? '24h',
                    weekStartsOn: user.preferences?.weekStartsOn ?? 1,
                    defaultReminderMins: user.preferences?.defaultReminderMins ?? 10
                }
            }
        })
    } catch (err) {
        console.error('Get profile error:', err)
        return res.status(500).json({ status: 'error', msg: 'Internal server error' })
    }
})


// UPDATE PROFILE
// Updates name and/or preferences — all fields are optional, only provided fields are updated
// Used by: Settings page (save name + reminder preference + theme)
router.post('/update', auth, async (req: any, res: Response) => {
    const { name, theme, timeFormat, weekStartsOn, defaultReminderMins } = req.body

    // Validate name if provided
    if (name !== undefined && (!name || !name.trim())) {
        return res.status(400).json({ status: 'error', msg: 'Name cannot be empty' })
    }

    // Validate theme if provided
    const validThemes = ['light', 'dark', 'system']
    if (theme !== undefined && !validThemes.includes(theme)) {
        return res.status(400).json({ status: 'error', msg: 'Theme must be light, dark or system' })
    }

    // Validate timeFormat if provided
    const validFormats = ['12h', '24h']
    if (timeFormat !== undefined && !validFormats.includes(timeFormat)) {
        return res.status(400).json({ status: 'error', msg: 'Time format must be 12h or 24h' })
    }

    // Validate weekStartsOn if provided (0 = Sun, 1 = Mon, ... 6 = Sat)
    if (weekStartsOn !== undefined && (weekStartsOn < 0 || weekStartsOn > 6)) {
        return res.status(400).json({ status: 'error', msg: 'weekStartsOn must be between 0 and 6' })
    }

    // Validate defaultReminderMins if provided (0 = no reminder, max 10080 = 7 days)
    if (defaultReminderMins !== undefined && (defaultReminderMins < 0 || defaultReminderMins > 10080)) {
        return res.status(400).json({ status: 'error', msg: 'Reminder must be between 0 and 10080 minutes' })
    }

    try {
        const user = await User.findById(req.user._id)
        if (!user) {
            return res.status(404).json({ status: 'error', msg: 'User not found' })
        }

        // Only update fields that were actually sent
        if (name !== undefined) user.name = name.trim()
        if (theme !== undefined) user.preferences.theme = theme
        if (timeFormat !== undefined) user.preferences.timeFormat = timeFormat
        if (weekStartsOn !== undefined) user.preferences.weekStartsOn = weekStartsOn
        if (defaultReminderMins !== undefined) user.preferences.defaultReminderMins = defaultReminderMins

        await user.save()

        return res.status(200).json({
            status: 'ok',
            msg: 'sucess',
            data: {
                name: user.name,
                preferences: {
                    theme: user.preferences.theme,
                    timeFormat: user.preferences.timeFormat,
                    weekStartsOn: user.preferences.weekStartsOn,
                    defaultReminderMins: user.preferences.defaultReminderMins
                }
            }
        })
    } catch (err) {
        console.error('Update profile error:', err)
        return res.status(500).json({ status: 'error', msg: 'Internal server error' })
    }
})


export default router