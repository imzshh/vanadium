/**
 * Created by benyue.liu on 2017/6/30.
 */
const dataSource = [
    {
        id: 1, //数据源唯一标识
        name: 'dimensionChart', //数据源名称
        status: 100, //数据状态：100,当前数据源已发出数据请求；200,数据请求成功；400,数据请求失败；600,数据源的数据请求参数不全，无法请求
        data: {}, //数据源数据：可以是任何类型（String、Object、Array、Number等）
    },
];
