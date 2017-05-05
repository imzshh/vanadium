/**
 * Created by benyue.liu on 2017/4/20.
 */
export const fontFamilies = [{value:'normal',name: '默认'},{value:'SimSun',name: '宋体'},{value:'SimHei',name: '黑体'},{value:'Microsoft YaHei',name:'微软雅黑'},{value:'Microsoft JhengHei',name:'微软正黑体'},
    {value:'NSimSun',name:'新宋体'},{value:'DFKai-SB',name:'标楷体'},{value:'FangSong',name:'仿宋'},{value:'KaiTi',name:'楷体'},
    {value:'FangSong_GB2312',name: '仿宋_GB2312'},{value:'KaiTi_GB2312',name: '楷体_GB2312'}];

export const fontStyles = [{name:'常规',value:0},{name:'粗体',value:1},{name:'斜体',value:2},{name:'粗偏斜体',value: 3}];

export function trimFontType(fontType){
    if(!fontType){
        return null;
    }
    const {r=0,g=0,b=0} = fontType || {};
    let fontFamily = 'normal';
    fontFamilies.forEach(list => {
        if(fontType.fontName == list.name){
            fontFamily = list.value;
        }
    });
    let newStyle = {
        fontStyle: 'normal',
        fontFamily: fontFamily,
        fontSize: fontType.fontSize ? parseInt(fontType.fontSize) : 'inherit',
        color: `rgb(${r},${g},${b})`
    };
    if((fontType.fontStyle & 1) == 1){
        newStyle.fontWeight = 'bold';
    }
    if((fontType.fontStyle & 2) == 2){
        newStyle.fontStyle = 'italic';
    }
    if((fontType.fontStyle & 3) == 3){
        newStyle.fontWeight = 'bold';
        newStyle.fontStyle = 'oblique';
    }
    if((fontType.fontStyle & 4) == 4){
        newStyle.textDecoration = 'underline';
    }
    if((fontType.fontStyle & 8) == 8){
        newStyle.textDecoration = 'line-through';
    }
    if((fontType.fontStyle & 4) == 4 && (fontType.fontStyle & 8) == 8){
        newStyle.textDecoration = 'line-through underline';
    }
    return newStyle;
}

export function  trimFontStyle(fontStyle){
    let newStyle = {
        fontStyle: 'normal',
    };
    if((fontStyle & 1) == 1){
        newStyle.fontWeight = 'bold';
    }
    if((fontStyle & 2) == 2){
        newStyle.fontStyle = 'italic';
    }
    if((fontStyle & 3) == 3){
        newStyle.fontWeight = 'bold';
        newStyle.fontStyle = 'oblique';
    }
    if((fontStyle & 4) == 4){
        newStyle.textDecoration = 'underline';
    }
    if((fontStyle & 8) == 8){
        newStyle.textDecoration = 'line-through';
    }
    if((fontStyle & 4) == 4 && (fontStyle & 8) == 8){
        newStyle.textDecoration = 'line-through underline';
    }
    return newStyle;
}