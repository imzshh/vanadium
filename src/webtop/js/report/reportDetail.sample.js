/**
 * Created by benyue.liu on 2017/5/4.
 */
const report = {
    archiveStrategy: {
        enabled: true, // 启用归档
        enablePublishingApproval: true, // 启用发布审核
        triggerMode: 'timing', // 报告的归档策略：timing(定时归档报告)；sample(新增样本后归档报告)
        period: 'day', // day, week, month
        time: '18:00', // 触发的时间
        weekDay: 'friday', // 星期几触发。Monday, Tuesday, Wednesday, Thursday, Friday, Satday, Sunday
        monthDay: 1, // 每月几日触发。FirstDay, LastDay, 1 - 31
    },
    attributes: [
        {
            label: '开始时间', // 标题
            name: 'timeFrom', // 用于关联（或被关联）其它项字段关键字
            controlType: 'dateTime', // 类型
            editableInViewMode: true,
            valueSource: 'queryString', // 字段关联级  如：报表级设置（reportAttribute）、页面级设置（pageAttribute）、手动设置（specified）、QueryString参数（queryString）、expression
            sourceFieldName: 'timeFrom', // 关联到url传参设置的相关字段
        },
        {
            label: '结束时间', // 标题
            name: 'timeTo', // 用于关联（或被关联）其它项字段关键字
            controlType: 'dateTime', // 类型
            editableInViewMode: true,
            valueSource: 'queryString',
            sourceFieldName: 'timeFrom',
        },
        {
            label: '背景色', // 标题
            name: 'reportBackgroundColor', // 用于关联（或被关联）其它项字段关键字
            controlType: 'string', // 类型
            editableInViewMode: false, // 查看状态下是否可以进行编辑
            valueSource: 'specified',
            value: '#ffffff',
        },
    ],
    dataSet: [
        {
            id: '1212', // 组件的id，或者数据源的id
            status: 200, //数据状态：100,当前数据源已发出数据请求；200,数据请求成功；400,数据请求失败；600,数据源的数据请求参数不全，无法请求
            data: {},
        },
        {
            id: '24',
            status: 200,
            data: {},
        },
    ],
    dataSources: [
        {
            name: 'PassRate', //数据源名称（和id共同确定组件UI绑定数据源项）
            type: 'FMPassRate', //数据源类型
            id: '1212', //数据源唯一标识,
            attributes: [
                {
                    name: 'startTime',
                    valueSource: 'reportAttribute',
                    sourceFieldName: 'timeFrom', // 关联到报表级设置的相关字段
                },
                {
                    name: 'partId',
                    valueSource: 'specified',
                    value: 15, // 手动选取零件id
                },
            ],
        },
    ],
    mastPages: [
        {
            attributes: [
                {
                    name: 'pageTemplate',
                },
            ],
            components: [],
        },
    ],
    pages: [
        {
            id: 12, // 页面的唯一标识
            attributes: [
                {
                    label: '背景色', // 标题
                    name: 'pageBackgroundColor', // 用于关联（或被关联）其它项字段关键字
                    controlType: 'color', // 类型
                    valueSource: 'reportAttribute',
                    sourceFieldName: 'reportBackgroundColor', // 关联到报表级设置的相关字段
                    relevanceSource: 'DataSourceName', //切换当前表单项显示隐藏的关联表单项
                    relevanceFields: '', //关联“DataSourceName”表单项的值，当只等于relevanceFields值或relevanceFields中包含相关的值时显示，否则隐藏表单项
                },
            ],
            components: [
                {
                    id: 34, // 组件的唯一标识
                    type: 'tendencyChart', // 趋势图组件（组件类型）
                    attributes: [
                        {
                            name: 'timeFrom',
                            valueSource: 'reportAttribute',
                            sourceFieldName: 'timeFrom', // 关联到报表级设置的（开始时间）字段
                        },
                        {
                            name: 'chartType',
                            valueSource: 'specified',
                            value: 'line', // 手动设置图表类型
                        },
                        {
                            label: '背景色', // 标题
                            name: 'pageBackgroundColor', // 用于关联（或被关联）其它项字段关键字
                            controlType: 'color', // 类型
                            valueSource: 'reportAttribute',
                            sourceFieldName: 'reportBackgroundColor', // 关联到报表级设置的相关字段
                        },
                    ],
                },
            ],
        },
    ],
};
