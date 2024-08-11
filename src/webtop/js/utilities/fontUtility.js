/**
 * Created by benyue.liu on 2017/4/20.
 */
export const fontFamilies = [
    { value: 'normal', name: '默认' },
    { value: 'SimSun', name: '宋体' },
    { value: 'SimHei', name: '黑体' },
    { value: 'Microsoft YaHei', name: '微软雅黑' },
    { value: 'Microsoft JhengHei', name: '微软正黑体' },
    { value: 'NSimSun', name: '新宋体' },
    { value: 'DFKai-SB', name: '标楷体' },
    { value: 'FangSong', name: '仿宋' },
    { value: 'KaiTi', name: '楷体' },
    { value: 'FangSong_GB2312', name: '仿宋_GB2312' },
    { value: 'KaiTi_GB2312', name: '楷体_GB2312' },
];

export const fontSizes = [
    { name: '8', value: 8 },
    { name: '9', value: 9 },
    { name: '10', value: 10 },
    { name: '11', value: 11 },
    { name: '12', value: 12 },
    { name: '13', value: 13 },
    { name: '14', value: 14 },
    { name: '15', value: 15 },
    { name: '16', value: 16 },
    { name: '17', value: 17 },
    { name: '18', value: 18 },
    { name: '19', value: 19 },
    { name: '20', value: 20 },
    { name: '21', value: 21 },
    { name: '22', value: 22 },
    { name: '23', value: 23 },
    { name: '24', value: 24 },
    { name: '25', value: 25 },
    { name: '26', value: 26 },
    { name: '27', value: 27 },
    { name: '28', value: 28 },
    { name: '29', value: 29 },
    { name: '30', value: 30 },
    { name: '31', value: 31 },
    { name: '32', value: 32 },
    { name: '33', value: 33 },
    { name: '34', value: 34 },
    { name: '35', value: 35 },
];

export const fontStyles = [
    { name: '常规', value: 0 },
    { name: '粗体', value: 1 },
    { name: '斜体', value: 2 },
    { name: '粗偏斜体', value: 3 },
];

export function trimFontType(fontType) {
    if (!fontType) {
        return null;
    }
    const { r = 0, g = 0, b = 0 } = fontType || {};
    let fontFamily = 'normal';
    fontFamilies.forEach((list) => {
        if (fontType.fontName == list.name) {
            fontFamily = list.value;
        }
    });
    let newStyle = {
        fontStyle: 'normal',
        fontFamily: fontFamily,
        fontSize: fontType.fontSize ? parseInt(fontType.fontSize) : 'inherit',
        color: `rgb(${r},${g},${b})`,
    };
    if ((fontType.fontStyle & 1) == 1) {
        newStyle.fontWeight = 'bold';
    }
    if ((fontType.fontStyle & 2) == 2) {
        newStyle.fontStyle = 'italic';
    }
    if ((fontType.fontStyle & 3) == 3) {
        newStyle.fontWeight = 'bold';
        newStyle.fontStyle = 'oblique';
    }
    if ((fontType.fontStyle & 4) == 4) {
        newStyle.textDecoration = 'underline';
    }
    if ((fontType.fontStyle & 8) == 8) {
        newStyle.textDecoration = 'line-through';
    }
    if ((fontType.fontStyle & 4) == 4 && (fontType.fontStyle & 8) == 8) {
        newStyle.textDecoration = 'line-through underline';
    }
    return newStyle;
}

export function trimFontStyle(fontStyle) {
    let newStyle = {
        fontStyle: 'normal',
    };
    if ((fontStyle & 1) == 1) {
        newStyle.fontWeight = 'bold';
    }
    if ((fontStyle & 2) == 2) {
        newStyle.fontStyle = 'italic';
    }
    if ((fontStyle & 3) == 3) {
        newStyle.fontWeight = 'bold';
        newStyle.fontStyle = 'oblique';
    }
    if ((fontStyle & 4) == 4) {
        newStyle.textDecoration = 'underline';
    }
    if ((fontStyle & 8) == 8) {
        newStyle.textDecoration = 'line-through';
    }
    if ((fontStyle & 4) == 4 && (fontStyle & 8) == 8) {
        newStyle.textDecoration = 'line-through underline';
    }
    return newStyle;
}

export function getFontStyle(style) {
    let fontStyleValue = 0;
    if ((style & 1) == 1) {
        fontStyleValue = 1;
        if ((style & 2) == 2) {
            fontStyleValue = 3;
        }
    } else if ((style & 2) == 2) {
        fontStyleValue = 2;
    }
    return fontStyleValue;
}
