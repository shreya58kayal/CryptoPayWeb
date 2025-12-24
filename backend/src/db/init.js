const mongoose = require('mongoose');
const { config } = require('../config/env');
const { encryptField, hashValue, hashSecret } = require('../utils/crypto');
const bcrypt = require('bcryptjs');
const {
  User,
  BankAccount,
  Transaction,
  Request,
  Notification,
  RiskAlert,
  TrustedContact,
  Device,
} = require('../models');

let isConnected = false;

const connectDb = async () => {
  if (isConnected) {
    console.log('📦 Using existing MongoDB connection');
    return;
  }

  try {
    await mongoose.connect(config.mongoUri);
    isConnected = true;
    console.log('🟢 Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    throw error;
  }
};

const ensureDemoUser = async () => {
  try {
    // Check if demo user already exists
    const existingUser = await User.findOne({ mobile_hash: hashValue('9999912345') });
    if (existingUser) {
      console.log('✅ Demo user already exists');
      return;
    }

    console.log('🔄 Creating demo user...');

    // Create demo user
    const demoUser = await User.create({
      name_enc: encryptField('Demo User'),
      email_enc: encryptField('demo@college.edu'),
      mobile_enc: encryptField('9999912345'),
      mobile_hash: hashValue('9999912345'),
      password_hash: bcrypt.hashSync('changeme', 10),
      secret_pin_hash: hashSecret('1234'),
      has_linked_bank: true,
      balance_cents: 8250000,
    });

    // Create bank account
    await BankAccount.create({
      user_id: demoUser._id,
      nickname: 'Personal Savings',
      account_number_enc: encryptField('123456789012'),
      ifsc_enc: encryptField('HDFC0001234'),
      upi_id_enc: encryptField('demo@bank'),
      is_primary: true,
    });

    // Create sample transactions
    await Transaction.create([
      {
        user_id: demoUser._id,
        direction: 'outgoing',
        counterparty: 'Ankit Sharma',
        description: 'Freelance payment release',
        amount_cents: 1250000,
        channel: 'Mobile',
        status: 'completed',
      },
      {
        user_id: demoUser._id,
        direction: 'incoming',
        counterparty: 'College Finance',
        description: 'Scholarship credit',
        amount_cents: -4500000,
        channel: 'Account',
        status: 'completed',
      },
    ]);

    // Create sample requests
    await Request.create([
      {
        user_id: demoUser._id,
        requester: 'Priya Patel',
        amount_cents: 920000,
        reason: 'College trip booking',
        status: 'pending',
        channel: 'Mobile',
        is_trusted: true,
      },
      {
        user_id: demoUser._id,
        requester: 'Campus Store',
        amount_cents: 210000,
        reason: 'Merchandise purchase',
        status: 'pending',
        channel: 'UPI',
        is_trusted: false,
      },
    ]);

    // Create notifications
    await Notification.create([
      {
        user_id: demoUser._id,
        type: 'incoming',
        title: '₹9,200 request from Priya Patel',
        detail: 'College trip booking',
        unread: true,
      },
      {
        user_id: demoUser._id,
        type: 'confirmation',
        title: 'Awaiting receiver confirmation',
        detail: '₹12,500 to Ankit Sharma',
        unread: false,
      },
    ]);

    // Create risk alerts
    await RiskAlert.create([
      {
        user_id: demoUser._id,
        level: 'medium',
        message: 'Late night transfer to new recipient',
        trigger: 'Behaviour anomaly',
      },
      {
        user_id: demoUser._id,
        level: 'high',
        message: 'Multiple OTP failures detected',
        trigger: 'KYC monitoring',
      },
    ]);

    // Create trusted contacts
    await TrustedContact.create([
      {
        user_id: demoUser._id,
        name: 'Priya Patel',
        phone: '+91 98208 11223',
        auto_allow: true,
      },
      {
        user_id: demoUser._id,
        name: 'Raghav Verma',
        phone: '+91 98333 44556',
        auto_allow: false,
      },
    ]);

    // Create devices
    await Device.create([
      {
        user_id: demoUser._id,
        device: 'MacBook Pro',
        location: 'Pune, IN',
        last_active: 'Active now',
        trusted: true,
      },
      {
        user_id: demoUser._id,
        device: 'Pixel 8',
        location: 'Mumbai, IN',
        last_active: 'Yesterday • 08:10 PM',
        trusted: true,
      },
      {
        user_id: demoUser._id,
        device: 'Library PC',
        location: 'Campus Lab',
        last_active: 'Nov 10 • 04:20 PM',
        trusted: false,
      },
    ]);

    console.log('✅ Demo user and data created successfully');
  } catch (error) {
    console.error('❌ Error creating demo user:', error);
    throw error;
  }
};

const initDb = async () => {
  await connectDb();
  await ensureDemoUser();
};

const getDb = () => {
  if (!isConnected) {
    throw new Error('Database not connected. Call initDb() first.');
  }
  return mongoose.connection;
};

module.exports = { initDb, getDb, connectDb };
