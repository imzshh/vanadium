/**
 * Created by benyue.liu on 2017/6/14.
 */
export function getMeasuredValueInfoConfig(lang) {
    return [
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.top,
            name: 'top',
            controlType: 'number',
            valueSource: 'specified',
            value: 0,
        },
        {
            groupName: lang.size,
            groupId: 1,
            label: lang.left,
            name: 'left',
            controlType: 'number',
            valueSource: 'specified',
            value: 0,
        },
        {
            name: 'width',
            value: 10,
        },
        {
            name: 'height',
            value: 10,
        },
        {
            groupName: lang.binding,
            groupId: 5,
            label: lang.dataSource,
            name: 'DataSourceName',
            valueSource: 'specified',
            controlType: 'select',
            controlProps: {
                allowClear: true,
                type: 'dimensionChart',
            },
            value: '',
        },
        {
            groupName: lang.basic,
            groupId: 3,
            label: lang.dimension,
            name: 'dimensionId',
            controlType: 'dimension',
            valueSource: 'specified',
            value: '',
        },
        {
            groupName: lang.basic,
            groupId: 3,
            label: lang.showDimensionName,
            name: 'isShowDimensionName',
            controlType: 'checkbox',
            valueSource: 'specified',
            value: false,
        },
        {
            groupName: lang.basic,
            groupId: 3,
            label: lang.labelType,
            name: 'labelType',
            controlType: 'select',
            controlProps: {
                children: [
                    {
                        value: 'noDisplay',
                        name: lang.noDisplay,
                    },
                    {
                        value: 'actual',
                        name: lang.showActual,
                    },
                    {
                        value: 'deviation',
                        name: lang.showDeviation,
                    },
                ],
            },
            valueSource: 'specified',
            value: 'noDisplay',
        },
        {
            groupName: lang.basic,
            groupId: 3,
            label: lang.showTypeName,
            name: 'isShowLabelName',
            controlType: 'checkbox',
            valueSource: 'specified',
            value: false,
        },
        {
            groupName: lang.basic,
            groupId: 3,
            label: lang.labelPosition,
            name: 'position',
            controlType: 'radioGroup',
            controlProps: {
                children: [
                    {
                        value: 'top',
                        name: lang.top,
                    },
                    {
                        value: 'bottom',
                        name: lang.bottom,
                    },
                    {
                        value: 'left',
                        name: lang.left,
                    },
                    {
                        value: 'right',
                        name: lang.right,
                    },
                ],
            },
            valueSource: 'specified',
            value: 'top',
        },
    ];
}
