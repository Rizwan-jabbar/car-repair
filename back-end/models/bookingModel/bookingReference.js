import mongoose from 'mongoose'
import Counter from '../counterModel/counterModel.js'

const getMaxStoredSequence = async (model) => {
    const [result] = await model.aggregate([
        { $match: { referenceNumber: { $regex: /^CR-\d{4}-\d+$/ } } },
        {
            $project: {
                sequence: {
                    $convert: {
                        input: { $arrayElemAt: [{ $split: ['$referenceNumber', '-'] }, 2] },
                        to: 'long',
                        onError: 0,
                        onNull: 0,
                    },
                },
            },
        },
        { $group: { _id: null, maxSequence: { $max: '$sequence' } } },
    ])

    return Number(result?.maxSequence || 0)
}

export const nextBookingReferenceSequence = async () => {
    const bookingModels = [
        mongoose.models.Booking,
        mongoose.models.EmergencyBooking,
    ].filter(Boolean)

    const storedSequences = await Promise.all(bookingModels.map(getMaxStoredSequence))
    const maxStoredSequence = Math.max(0, ...storedSequences)

    await Counter.findOneAndUpdate(
        { name: 'bookingReference' },
        { $max: { sequence: maxStoredSequence } },
        { returnDocument: 'after', upsert: true },
    )

    const counter = await Counter.findOneAndUpdate(
        { name: 'bookingReference' },
        { $inc: { sequence: 1 } },
        { returnDocument: 'after' },
    )

    if (!counter) {
        throw new Error('Unable to allocate booking reference number')
    }

    return counter.sequence
}
