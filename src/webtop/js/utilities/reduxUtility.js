import {connect} from 'react-redux';
import * as typeUtility from './typeUtility';

let actions = require('../actions/index');

const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;

if(!String.prototype.colorHex){
    String.prototype.colorHex = function(){
        let that = this;
        if(/^(rgb|RGB)/.test(that)){
            let aColor = that.substring(4,that.length - 1).split(",");
            let strHex = "#";
            for(let i=0; i<aColor.length; i++){
                let hex = Number(aColor[i]).toString(16);
                if(hex === "0"){
                    hex += hex;
                }
                strHex += hex;
            }
            if(strHex.length !== 7){
                strHex = that;
            }
            return strHex;
        }else if(reg.test(that)){
            let aNum = that.replace(/#/,"").split("");
            if(aNum.length === 6){
                return that;
            }else if(aNum.length === 3){
                let numHex = "#";
                for(let i=0; i<aNum.length; i+=1){
                    numHex += (aNum[i]+aNum[i]);
                }
                return numHex;
            }
        }else{
            return that;
        }
    };
}

if(!String.prototype.colorRgb){
    String.prototype.colorRgb = function(){
        let sColor = this.toLowerCase();
        if(sColor && reg.test(sColor)){
            if(sColor.length === 4){
                let sColorNew = "#";
                for(let i=1; i<4; i+=1){
                    sColorNew += sColor.slice(i,i+1).concat(sColor.slice(i,i+1));
                }
                sColor = sColorNew;
            }
            let sColorChange = [];
            for(let i=1; i<7; i+=2){
                sColorChange.push(parseInt(sColor.slice(i,i+2),16));
            }
            return sColorChange;
        }else{
            return sColor;
        }
    };
}

if(!Date.prototype.format){
    Date.prototype.format = function (fmt) {
        var o = {
            "M+": this.getMonth() + 1, //月份
            "d+": this.getDate(), //日
            "H+": this.getHours(), //小时
            "m+": this.getMinutes(), //分
            "s+": this.getSeconds(), //秒
            "q+": Math.floor((this.getMonth() + 3) / 3), //季度
            "S": this.getMilliseconds() //毫秒
        };
        if (/(y+)/.test(fmt)) fmt = fmt.replace(RegExp.$1, (this.getFullYear() + "").substr(4 - RegExp.$1.length));
        for (var k in o)
            if (new RegExp("(" + k + ")").test(fmt)) fmt = fmt.replace(RegExp.$1, (RegExp.$1.length == 1) ? (o[k]) : (("00" + o[k]).substr(("" + o[k]).length)));
        return fmt;
    };
}

if(!Array.prototype.isExistObj){
    Array.prototype.isExistObj = function(key,value){
        const array = this;
        if(!array || array.constructor !== Array){
            throw new Error;
        }
        let isExist = false;
        if(array.length){
            array.forEach(item => {
                if(item[key] == value){
                    isExist = true;
                }
            });
        }
        return isExist;
    };
}

export function connectComponent(options) {
  let mapStateToProps = function (state) {
    let props = {};
    options.stateProps.forEach(function (eachStateProp) {
      if (typeUtility.isUndefined(eachStateProp)) {
        return;
      }
      props[eachStateProp] = state[eachStateProp];
    });
    return props;
  };

  let actionProps = {};
  options.actionProps.forEach(function (eachActionProp) {
    if (typeUtility.isUndefined(actions[eachActionProp])) {
      console.error("Warning: Undefined actionProp '" + eachActionProp + "' used in component '" + typeUtility.getFunctionName(options.component) + "'");
      return;
    }
    actionProps[eachActionProp] = actions[eachActionProp];
  });

  return connect(mapStateToProps, actionProps)(options.component);
}

export function getModelId(storeProps){
    const {partCatalogCurrentNode} = storeProps.appState;
    if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
      return;
    }
    const {regions} = storeProps;
    let modelId = null;
    let regionId = null;
    if (partCatalogCurrentNode.type === 'part') {
      modelId = partCatalogCurrentNode.id;
    } else if (partCatalogCurrentNode.type == 'region') {
      regionId = partCatalogCurrentNode.id;
      const region = regions.getById(regionId);
      modelId = region && region.get('modelId');
    }
    return modelId;
}

export function getRegionId(storeProps){
    const {partCatalogCurrentNode} = storeProps.appState;
    if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
        return;
    }
    const {regions} = storeProps;
    let regionId = null;
    if (partCatalogCurrentNode.type == 'region') {
        regionId = partCatalogCurrentNode.id;
    }
    return regionId;
}


