require("dotenv").config({ path: ".env.local" });
const mongoose = require("mongoose");

async function migrate() {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/placement-cell');
    console.log('Connected to MongoDB.');
    
    // Drive collection
    const drives = await mongoose.connection.collection('drives').find({}).toArray();
    let drivesUpdated = 0;
    for (const d of drives) {
        let changed = false;
        if (d.batches && Array.isArray(d.batches) && d.batches.some(b => typeof b === 'string')) {
            d.batches = d.batches.map(b => Number(b)).filter(n => !isNaN(n));
            changed = true;
        }
        if (d.eoi && d.eoi.batches && Array.isArray(d.eoi.batches) && d.eoi.batches.some(b => typeof b === 'string')) {
            d.eoi.batches = d.eoi.batches.map(b => Number(b)).filter(n => !isNaN(n));
            changed = true;
        }
        
        if (changed) {
            await mongoose.connection.collection('drives').updateOne({_id: d._id}, { 
                $set: { batches: d.batches, 'eoi.batches': d.eoi ? d.eoi.batches : null } 
            });
            drivesUpdated++;
        }
    }
    
    // Recruitment Process collection
    const processes = await mongoose.connection.collection('recruitmentprocesses').find({}).toArray();
    let processesUpdated = 0;
    for (const p of processes) {
        let changed = false;
        if (p.rounds) {
            p.rounds.forEach(r => {
                if (r.students) {
                    r.students.forEach(s => {
                        if (typeof s.batch === 'string') {
                            s.batch = Number(s.batch) || s.batch;
                            changed = true;
                        }
                    });
                }
            });
        }
        if (changed) {
            await mongoose.connection.collection('recruitmentprocesses').updateOne({_id: p._id}, { $set: { rounds: p.rounds } });
            processesUpdated++;
        }
    }
    
    console.log(`Migration Complete: ${drivesUpdated} drives updated, ${processesUpdated} recruitment processes updated.`);
    process.exit(0);
}
migrate().catch(console.error);
