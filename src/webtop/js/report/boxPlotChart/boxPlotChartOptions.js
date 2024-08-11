import * as webtopUtility from '../../utilities/webtopUtility';

export function setBoxPlotChartOptions(chartData, chartSet) {
    const data = echarts.dataTool.prepareBoxplotData([
        [850, 740, 900, 1070, 930, 850, 950, 980, 980, 880],
        [960, 940, 960, 940, 880, 800, 850, 880, 900, 840],
        [880, 880, 880, 860, 720, 720, 620, 860, 970, 950],
        [890, 810, 810, 820, 800, 770, 760, 740, 750, 760],
        [890, 840, 780, 810, 760, 810, 790, 810, 820, 850],
    ]);
    return {
        animation: false,
        tooltip: {
            trigger: 'item',
        },
        grid: {
            show: true,
            borderColor: webtopUtility.getBlackColor(),
            borderWidth: 1,
            top: 0,
            left: 20,
            right: 0,
            bottom: 20,
            containLabel: false,
        },
        xAxis: {
            type: 'category',
            data: data.axisData,
            axisLabel: {
                formatter: function (value) {
                    return '{a|' + value + '}';
                },
                rich: {
                    a: {
                        fontSize: 12,
                        color: '#ff0000',
                        transform: 'scale(0.5)',
                        '-webkit-transform': 'scale(0.5)',
                    },
                },
            },
            splitArea: {
                show: false,
            },
            splitLine: {
                show: false,
            },
        },
        yAxis: {
            type: 'value',
            nameRotate: -90,
            axisLabel: {
                formatter: function (value) {
                    return '{a|' + value + '}';
                },
                rich: {
                    a: {
                        fontSize: 12,
                        color: '#ff0000',
                        transform: 'scale(0.5)',
                        '-webkit-transform': 'scale(0.5)',
                    },
                },
            },
            splitArea: {
                show: false,
            },
            splitLine: {
                show: false,
            },
        },
        series: [
            {
                type: 'boxplot',
                data: data.boxData,
                itemStyle: {
                    normal: {
                        borderColor: '#000000',
                    },
                },
                tooltip: {
                    formatter: function (param) {
                        return ['upper: ' + param.data[4], 'lower: ' + param.data[0]].join('<br/>');
                    },
                },
            },
            {
                name: 'outlier',
                type: 'scatter',
                symbol: 'circle',
                symbolSize: 6,
                data: data.outliers,
            },
        ],
    };
}
