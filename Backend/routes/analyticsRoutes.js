const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

// customer analytics
router.get('/houseowners/active', analyticsController.getActiveHouseOwners);
router.get('/houseowners/inactive', analyticsController.getInactiveHouseOwners);
router.get('/houseowners/total', analyticsController.getTotalHouseOwners);
router.get('/houseowners/maximum', analyticsController.getMaximumHouseOwners);
router.get(
    '/houseowners/month',
    analyticsController.getAddedHouseOwnersThisMonth,
);

// messages analytics
router.get('/messages/read', analyticsController.getReadMessages);
router.get('/messages/unread', analyticsController.getUnreadMessages);
router.get(
    '/messages/uncontacted',
    analyticsController.getUncontactedCustomers,
);
router.get('/messages/month', analyticsController.getContactsThisMonth);

// leads analytics
router.get('/leads/month', analyticsController.getLeadsThisMonth);
router.get('/leads/total', analyticsController.getTotalLeads);
router.get('/leads/maximum', analyticsController.getMaximumLeads);

module.exports = router;
