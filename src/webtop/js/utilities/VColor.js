/**
 * Created by benyue.liu on 2017/6/27.
 */

class VColor {
    constructor(colorRGB) {
        this.colorRGB = colorRGB;
    }

    static parseColorRgb(colorRGB) {
        const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
        let sColor = colorRGB.toLowerCase();
        if (sColor && reg.test(sColor)) {
            if (sColor.length === 4) {
                let sColorNew = '#';
                for (let i = 1; i < 4; i += 1) {
                    sColorNew += sColor.slice(i, i + 1).concat(sColor.slice(i, i + 1));
                }
                sColor = sColorNew;
            }
            let sColorChange = [];
            for (let i = 1; i < 7; i += 2) {
                sColorChange.push(parseInt(sColor.slice(i, i + 2), 16));
            }
            return sColorChange;
        } else {
            return sColor;
        }
    }

    static parseColorHex(colorHex) {
        const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
        let that = colorHex;
        if (/^(rgb|RGB)/.test(that)) {
            let aColor = that.substring(4, that.length - 1).split(',');
            let strHex = '#';
            for (let i = 0; i < aColor.length; i++) {
                let hex = Number(aColor[i]).toString(16);
                if (hex === '0') {
                    hex += hex;
                }
                strHex += hex;
            }
            if (strHex.length !== 7) {
                strHex = that;
            }
            return strHex;
        } else if (reg.test(that)) {
            let aNum = that.replace(/#/, '').split('');
            if (aNum.length === 6) {
                return that;
            } else if (aNum.length === 3) {
                let numHex = '#';
                for (let i = 0; i < aNum.length; i += 1) {
                    numHex += aNum[i] + aNum[i];
                }
                return numHex;
            }
        } else {
            return that;
        }
    }

    static parseColorArray(colorArray) {
        let that = colorArray;
        if (colorArray) {
            let strHex = '#';
            let len = colorArray.length;
            for (let i = 0; i < len; i++) {
                let hex = Number(colorArray[i]).toString(16);
                if (hex === '0') {
                    hex += hex;
                }
                strHex += hex;
            }
            if (strHex.length !== 7) {
                strHex = that;
            }
            return strHex;
        } else {
            return that;
        }
    }
}

export default VColor;
