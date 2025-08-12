const dotenv = require('dotenv');
const { createReadStream, existsSync } = require('fs');
const { join } = require('path');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db.js')

const Driver = require('../models/Driver.js');
const RouteModel = require('../models/Route.js');
const Order = require('../models/Order.js');
const User = require('../models/User.js');

dotenv.config();

const { genSalt, hash: _hash } = bcrypt;

const currentDir = __dirname;

async function parseDriversCSV(filePath) {
    return new Promise((resolve, reject) => {
        const results = [];
        const fileContent = [];
        createReadStream(filePath, { encoding: 'utf8' })
            .on('data', (chunk) => {
                fileContent.push(chunk);
            })
            .on('end', () => {
                const lines = fileContent.join('').split('\n').filter(Boolean).slice(1);
                lines.forEach((line) => {
                    const match = line.trim().match(/^(\S+)\s+(\d+)\s+(.+)$/);
                    if (match) {
                        const [, name, shift_hours, past_week_hours] = match;
                        results.push({
                            name,
                            shift_hours: Number(shift_hours),
                            past_week_hours
                        });
                    }
                });
                resolve(results);
            })
            .on('error', reject);
    });
}

async function parseRoutesCSV(filePath) {
    return new Promise((resolve, reject) => {
        const results = [];
        const fileContent = [];
        createReadStream(filePath, { encoding: 'utf8' })
            .on('data', (chunk) => {
                fileContent.push(chunk);
            })
            .on('end', () => {
                const lines = fileContent.join('').split('\n').filter(Boolean).slice(1);
                lines.forEach((line) => {
                    const values = line.trim().split(/\s+/).filter(Boolean);
                    if (values.length === 4) {
                        results.push({
                            route_id: Number(values[0]),
                            distance_km: Number(values[1]),
                            traffic_level: values[2],
                            base_time_min: Number(values[3])
                        });
                    }
                });
                resolve(results);
            })
            .on('error', reject);
    });
}

async function parseOrdersCSV(filePath) {
    return new Promise((resolve, reject) => {
        const results = [];
        const fileContent = [];
        createReadStream(filePath, { encoding: 'utf8' })
            .on('data', (chunk) => {
                fileContent.push(chunk);
            })
            .on('end', () => {
                const lines = fileContent.join('').split('\n').filter(Boolean).slice(1);
                lines.forEach((line) => {
                    const values = line.trim().split(/\s+/).filter(Boolean);
                    if (values.length === 4) {
                        results.push({
                            order_id: Number(values[0]),
                            value_rs: Number(values[1]),
                            route_id: Number(values[2]),
                            delivery_time: values[3]
                        });
                    }
                });
                resolve(results);
            })
            .on('error', reject);
    });
}


async function loadCSVs() {
    const dataDir = join(__dirname, '..', '..', 'data');

    const dCount = await Driver.countDocuments();
    if (dCount === 0 && existsSync(join(dataDir, 'drivers.csv'))) {
        const rows = await parseDriversCSV(join(dataDir, 'drivers.csv'));
        await Promise.all(rows.map(async (r) => {
            const doc = new Driver({
                name: r.name,
                shift_hours: r.shift_hours,
                past_week_hours: r.past_week_hours
            });
            await doc.save();
        }));
        console.log('Loaded drivers');
    }

    const rCount = await RouteModel.countDocuments();
    if (rCount === 0 && existsSync(join(dataDir, 'routes.csv'))) {
        const rows = await parseRoutesCSV(join(dataDir, 'routes.csv'));
        await Promise.all(rows.map(async (r) => {
            const doc = new RouteModel({
                route_id: r.route_id,
                distance_km: r.distance_km,
                traffic_level: r.traffic_level,
                base_time_min: r.base_time_min
            });
            await doc.save();
        }));
        console.log('Loaded routes');
    }

    const oCount = await Order.countDocuments();
    if (oCount === 0 && existsSync(join(dataDir, 'orders.csv'))) {
        const rows = await parseOrdersCSV(join(dataDir, 'orders.csv'));
        await Promise.all(rows.map(async (r) => {
            const doc = new Order({
                order_id: r.order_id,
                value_rs: r.value_rs,
                route_id: r.route_id,
                delivery_time: r.delivery_time
            });
            await doc.save();
        }));
        console.log('Loaded orders');
    }
}

async function ensureAdmin() {
    const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
    if (!existing) {
        const salt = await genSalt(10);
        const hash = await _hash(process.env.ADMIN_PASSWORD || 'password', salt);
        const u = new User({ email: process.env.ADMIN_EMAIL, passwordHash: hash });
        await u.save();
        console.log('Created admin user:', process.env.ADMIN_EMAIL);
    } else {
        console.log('Admin user exists');
    }
}

async function loadData() {
    try {
        // await connectDB(process.env.MONGODB_URI)
        // await Driver.deleteMany({});
        // await RouteModel.deleteMany({});
        // await Order.deleteMany({});
        // await User.deleteMany({});
        // console.log('Cleared all collections for reload');
        await loadCSVs();
        await ensureAdmin();
    } catch (err) {
        console.error('loadData error', err);
    }
}

module.exports = loadData;
// loadData();





// require('dotenv').config()
// const fs = require('fs')
// const path = require('path')
// const csv = require('csv-parser')
// const bcrypt = require('bcryptjs')

// const Driver = require('../models/Driver')
// const RouteModel = require('../models/Route')
// const Order = require('../models/Order')
// const User = require('../models/User')

// async function csvToArray(filePath) {
//   return new Promise((resolve, reject) => {
//     const results = []
//     fs.createReadStream(filePath)
//       .pipe(csv({ separator: '\t' }).on('error', reject))
//       .on('data', (data) => results.push(data))
//       .on('end', () => resolve(results))
//   })
// }

// async function loadCSVs() {
//   const dataDir = path.join(__dirname, '..', '..', 'data')

//   // Drivers
//   const dCount = await Driver.countDocuments()
//   if (dCount === 0 && fs.existsSync(path.join(dataDir, 'drivers.csv'))) {
//     // drivers.csv columns: name,shift_hours,past_week_hours
//     const rows = await csvToArray(path.join(dataDir, 'drivers.csv'))
//     await Promise.all(rows.map(async (r) => {
//       const doc = new Driver({
//         name: r.name,
//         shift_hours: Number(r.shift_hours),
//         past_week_hours: r.past_week_hours
//       })
//       await doc.save()
//     }))
//     console.log('Loaded drivers')
//   }

//   // Routes
//   const rCount = await RouteModel.countDocuments()
//   if (rCount === 0 && fs.existsSync(path.join(dataDir, 'routes.csv'))) {
//     // route_id,distance_km,traffic_level,base_time_min
//     const rows = await csvToArray(path.join(dataDir, 'routes.csv'))
//     await Promise.all(rows.map(async (r) => {
//       const doc = new RouteModel({
//         route_id: Number(r.route_id),
//         distance_km: Number(r.distance_km),
//         traffic_level: r.traffic_level,
//         base_time_min: Number(r.base_time_min)
//       })
//       await doc.save()
//     }))
//     console.log('Loaded routes')
//   }

//   // Orders
//   const oCount = await Order.countDocuments()
//   if (oCount === 0 && fs.existsSync(path.join(dataDir, 'orders.csv'))) {
//     // order_id,value_rs,route_id,delivery_time
//     const rows = await csvToArray(path.join(dataDir, 'orders.csv'))
//     await Promise.all(rows.map(async (r) => {
//       const doc = new Order({
//         order_id: Number(r.order_id),
//         value_rs: Number(r.value_rs),
//         route_id: Number(r.route_id),
//         delivery_time: r.delivery_time
//       })
//       await doc.save()
//     }))
//     console.log('Loaded orders')
//   }
// }

// async function ensureAdmin() {
//   const existing = await User.findOne({ email: process.env.ADMIN_EMAIL })
//   if (!existing) {
//     const salt = await bcrypt.genSalt(10)
//     const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'password', salt)
//     const u = new User({ email: process.env.ADMIN_EMAIL, passwordHash: hash })
//     await u.save()
//     console.log('Created admin user:', process.env.ADMIN_EMAIL)
//   } else {
//     console.log('Admin user exists')
//   }
// }

// module.exports = async function loadData() {
//   try {
//     await loadCSVs()
//     await ensureAdmin()
//   } catch (err) {
//     console.error('loadData error', err)
//   }
// }

