/**
 * Created by jianglei on 2016/4/21.
 */
var objectUtility = require('./../utilities/objectUtility');
export function exportAction(name, otions) {
    //tendencyReport,qualificationRateReport,cpPpReport
    let url = '/exportReport?url=' + encodeURIComponent('http://' + window.location.host + `/app/#/${name}?` + objectUtility.serializeToFormUrlencoded(otions));
    window.open(url);
}
module.exports = exportAction;
