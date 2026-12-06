const test = require('node:test');
const assert = require('node:assert/strict');
const {validate} = require('./protocol.js');
const move = {version:1,sequence:0,tick:0,type:'move',units:[1,2],x:20,y:30};
test('valid movement',()=>assert.equal(validate(move),true));
test('invalid commands',()=>{for(const patch of [{version:2},{sequence:-1},{tick:0.5},{units:[]},{units:[1,1]},{x:Infinity},{type:'unknown'}]) assert.equal(validate({...move,...patch}),false);});
test('attack and stop',()=>{assert.equal(validate({...move,type:'attack',target:3}),true);assert.equal(validate({...move,type:'attack',target:-1}),false);assert.equal(validate({...move,type:'stop'}),true);});
