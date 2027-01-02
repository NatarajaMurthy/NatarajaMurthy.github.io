'use strict';
// Run: node --test tests/mft-smart-calculator-annual-input.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('../projects/money-flow-tracker/smart-calculator/calculator.js');

const valid = [
  ['Annual bills ₹57,600', '₹4,800.00 per month'],
  ['Annual bill of ₹57,600', '₹4,800.00 per month'],
  ['Bill ₹57,600 in 12 months', '₹4,800.00 per month'],
  ['Split ₹2,450 across 3 people', 'Equal split with exact paise'],
  ['50/30/20 budget for ₹30,000 monthly', '50 / 30 / 20 illustration'],
  ['Save ₹50,000 at ₹4,000 monthly', '13 months'],
];
for (const [query, headline] of valid) {
  test(query, () => assert.equal(E.parse(query).output.headline, headline));
}

const ambiguous = [
  'Annual bills ₹57,600 per month',
  'Annual bills ₹57,600 monthly',
  'Annual bill of 57600 PER MONTH?',
  'Annual bills ₹57,600 per  month',
];
for (const query of ambiguous) {
  test('Reject: ' + query, () => assert.throws(
    () => E.parse(query),
    { name: 'Error', message: /total bill amount for the year/ }
  ));
}
