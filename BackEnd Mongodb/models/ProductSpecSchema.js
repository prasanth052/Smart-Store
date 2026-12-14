const mongoose = require('mongoose')

const mobileSpecSchema = new mongoose.Schema({
    sku: { type: String, required: true, unique: true },
    processor: String,
    color: String,
    ram: String,
    storage: String,
    displaySize: String,
    refreshRate: String,
    megapixels: String,
    lenses: String,
    computationalPhotography: String,
    tofSensor: String,
    batteryCapacity: String,
    fastCharging: String,
    batteryType: String,
    support5g: String,
    wifi: String,
    bluetooth: String,
    gps: String,
    irBlaster: String,
    os: String,
    biometric: String,
    aiFeatures: String,
    buildQuality: String,
    waterResistance: String,
    thumbnails: {
        type: [String],
        validate: {
            validator: function (value) {
                return Array.isArray(value) && value.length === 4;
            },
            message: 'Exactly 4 thumbnail images are required.',
        },
        required: true
    }

}, { _id: false });

const clothesSpecSchema = new mongoose.Schema({
    sku: { type: String, required: true, unique: true },
    fabric: String,
    size: String,
    material: String,
    color: String,
    fitType: String,
    sleeveType: String,
    neckType: String,
    thumbnails: {
        type: [String],
        validate: {
            validator: function (value) {
                return Array.isArray(value) && value.length === 4;
            },
            message: 'Exactly 4 thumbnail images are required.',
        },
        required: true
    }
}, { _id: false });


const shoesSpecSchema = new mongoose.Schema({
    sku: { type: String, required: true, unique: true },
    shoeSize: String,
    material: String,
    color: String,
    soleType: String,
    thumbnails:[String]
}, { _id: false });

const laptopSpecSchema = new mongoose.Schema({
    sku: { type: String, required: true, unique: true },
    processor: String,
    ram: String,
    Memory: String,
    screensize: String,
    graphics: String,
    battery: String,
    bluetooth: String,
    os: String,
    dimension: String,
    weight: String,
    resolution: String,
    slot: String,
    thumbnails: {
        type: [String],
        validate: {
            validator: function (value) {
                return Array.isArray(value) && value.length === 4;
            },
            message: 'Exactly 4 thumbnail images are required.',
        },
        required: true
    }
}, { _id: false });

module.exports = {
    clothes: clothesSpecSchema,
    shoes: shoesSpecSchema,
    mobile: mobileSpecSchema,
    laptop: laptopSpecSchema,
};