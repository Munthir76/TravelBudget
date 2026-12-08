import {test} from 'node:test';import assert from 'node:assert/strict';import {totals,categoryTotals,positive,round} from '../src/lib/budget.js';
test('remaining budget and percent',()=>assert.deepEqual(totals({budget:5000,expenses:[{amount:1200},{amount:700}]}),{spent:1900,remaining:3100,percent:38}));
test('overspending is represented accurately',()=>assert.deepEqual(totals({budget:100,expenses:[{amount:125}]}),{spent:125,remaining:-25,percent:125}));
test('category aggregation',()=>assert.deepEqual(categoryTotals([{category:'Food',amount:10.1},{category:'Food',amount:20.2},{category:'Transport',amount:10}]),[{name:'Food',total:30.3},{name:'Transport',total:10}]));
test('rejects invalid and tiny amounts',()=>{for(const value of ['',0,-1,'abc',Infinity,0.001,1000000001])assert.equal(positive(value),false);assert.equal(positive('25.50'),true);assert.equal(round(1.005),1.01)});
