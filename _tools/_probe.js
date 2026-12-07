var parts = ['4','5','0','0'];
var x = '(?<![\\d])' + parts.join('[\\s\\u00a0]?)' + '(?![\\d])';
console.log(x);
console.log(new RegExp(x).source);
console.log('4 500'.replace(new RegExp(x, 'g'), '5000'));
