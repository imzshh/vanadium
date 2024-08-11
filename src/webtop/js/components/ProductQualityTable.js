/**
 * Created by Administrator on 2016-7-19.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';
import { Table, Button } from 'antd';
import { onExportBasicExcel } from '../utilities/excelExport';
class ProductQualityTable extends Component {
    render() {
        const { style, lang } = this.props;
        let tableData = this.getDimensionData();
        let columns = [],
            dataSource = [];
        if (tableData) {
            columns = tableData.columns;
            dataSource = tableData.dataSource;
        }
        const xValue = columns.length > 15 ? 1380 + 140 * (columns.length - 15) : 1380,
            yValue = style && style.height ? style.height : 300;
        let tableParams = {
            columns: columns,
            dataSource: dataSource,
            scroll: { x: xValue },
        };
        if (dataSource && dataSource.length) {
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                scroll: { x: xValue, y: yValue },
                bodyStyle: { height: yValue },
            };
        }
        return (
            <div>
                {dataSource.length > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'right', padding: '10px' }}>
                        <Button type="primary" onClick={() => onExportBasicExcel(tableParams.columns, dataSource)}>
                            {/* <Button type="primary" loading={isLoading} disabled={isLoading} onClick={this.handleQueryCii.bind(this)}> */}
                            {lang.export}
                        </Button>
                    </div>
                )}
                <Table {...tableParams} size="middle" pagination={false} />
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        return this.props.data != nextProps.data;
    }

    getDimensionData() {
        const { data } = this.props;
        if (!data) {
            return null;
        }
        const { dimensions, cycles, metrics } = data;
        const dataSource = [];
        const { columns, cycleObj } = this.getCycleData(cycles);
        const metricObj = this.getMetricData(metrics, cycleObj);
        dimensions &&
            dimensions.forEach((dimension) => {
                let spec = 0,
                    sub = 0;
                let { tolerances = [], statistic } = dimension;
                let reject = statistic.amoutOutOfReject || 0;
                if (statistic.amoutOutOfSpec != null && statistic.amoutOutOfReject != null) {
                    spec = statistic.amoutOutOfSpec - statistic.amoutOutOfReject;
                }
                let dataSourceItem = {
                    key: dimension.id,
                    name: dimension.name,
                    description: dimension.description,
                    reject: reject,
                    spec: spec,
                    subSpec: sub,
                    maximal: statistic.maximal ? parseFloat(statistic.maximal).toFixed(2) : statistic.maximal,
                    minimal: statistic.minimal ? parseFloat(statistic.minimal).toFixed(2) : statistic.minimal,
                    range: statistic.range ? parseFloat(statistic.range).toFixed(2) : statistic.range,
                    average: statistic.average ? parseFloat(statistic.average).toFixed(2) : statistic.average,
                    sixSigma: statistic.sixSigma ? parseFloat(statistic.sixSigma).toFixed(2) : statistic.sixSigma,
                    cp: statistic.cp ? parseFloat(statistic.cp).toFixed(2) : statistic.cp,
                    cpk: statistic.cpk ? parseFloat(statistic.cpk).toFixed(2) : statistic.cpk,
                    pp: statistic.pp ? parseFloat(statistic.pp).toFixed(2) : statistic.pp,
                    ppk: statistic.ppk ? parseFloat(statistic.ppk).toFixed(2) : statistic.ppk,
                };
                let usValue = null,
                    lsValue = null,
                    urValue = null,
                    lrValue = null,
                    utValue = null,
                    ltValue = null;
                tolerances.forEach((tolerance) => {
                    const value = tolerance.value ? tolerance.value : null;
                    if (tolerance.code == 'SpecUpper') {
                        usValue = value;
                        dataSourceItem.us = value;
                    } else if (tolerance.code == 'SpecLower') {
                        lsValue = value;
                        dataSourceItem.ls = value;
                    } else if (tolerance.code == 'RejectUpper') {
                        urValue = value;
                        dataSourceItem.ur = value;
                    } else if (tolerance.code == 'RejectLower') {
                        lrValue = value;
                        dataSourceItem.lr = value;
                    } else if (tolerance.code == 'TrendUpper') {
                        utValue = value;
                        dataSourceItem.ut = value;
                    } else if (tolerance.code == 'TrendLower') {
                        ltValue = value;
                        dataSourceItem.lt = value;
                    }
                });
                const currentMetric = metricObj['dimension_' + dimension.id];
                if (currentMetric) {
                    dataSourceItem = Object.assign({}, dataSourceItem, currentMetric);
                    dataSourceItem.subSpec = this.getAmountOutOfSubSpec(lsValue, usValue, currentMetric);
                }
                lsValue = lsValue != null ? lsValue : '--';
                usValue = usValue != null ? usValue : '--';
                dataSourceItem.specValue = usValue + '/' + lsValue;
                dataSource.push(dataSourceItem);
            });
        return { dataSource, columns };
    }

    getAmountOutOfSubSpec(lowerTol, upperTol, cyclesOfDimension) {
        let subAmountOutOfSpec = 0;
        cyclesOfDimension &&
            Object.keys(cyclesOfDimension).forEach((key) => {
                const deviation = cyclesOfDimension[key];
                const subLowerTol = lowerTol && lowerTol * 0.75;
                const subUpperTol = upperTol && upperTol * 0.75;
                if (deviation != null) {
                    if (lowerTol != null && upperTol != null) {
                        if (subLowerTol > deviation || deviation > subUpperTol) {
                            subAmountOutOfSpec++;
                        }
                    } else if (lowerTol != null && upperTol == null) {
                        if (subLowerTol > deviation) {
                            subAmountOutOfSpec++;
                        }
                    } else if (lowerTol == null && upperTol != null) {
                        if (deviation > subUpperTol) {
                            subAmountOutOfSpec++;
                        }
                    }
                }
            });
        return subAmountOutOfSpec;
    }

    getCycleData(cycles) {
        const { lang } = this.props;
        const cycleObj = {};
        let columns = [
            {
                title: 'reject',
                dataIndex: 'reject',
                sorter: (a, b) => a.reject - b.reject,
                render: (item, data, index) => {
                    return (
                        <span style={{ backgroundColor: webtop.getPurpleColor() }} className="v-product-quality-table-span">
                            {data.reject}
                        </span>
                    );
                },
                width: 80,
            },
            {
                title: 'spec',
                dataIndex: 'spec',
                sorter: (a, b) => a.spec - b.spec,
                render: (item, data, index) => {
                    return (
                        <span className="v-product-quality-table-span" style={{ backgroundColor: webtop.getRedColor() }}>
                            {data.spec}
                        </span>
                    );
                },
                width: 80,
            },
            {
                title: 'subSpec',
                dataIndex: 'subSpec',
                sorter: (a, b) => a.subSpec - b.subSpec,
                render: (item, data, index) => {
                    return (
                        <span className="v-product-quality-table-span" style={{ backgroundColor: webtop.getYellowColor() }}>
                            {data.spec}
                        </span>
                    );
                },
                width: 80,
            },
            {
                title: lang.monitoringName,
                dataIndex: 'name',
                render: (item, data, index) => {
                    return (
                        <span className="v-product-quality-table-span" style={{ width: 130 }}>
                            {data.name}
                        </span>
                    );
                },
                width: 130,
            },
            {
                title: lang.spec,
                dataIndex: 'specValue',
                render: (item, data, index) => {
                    return (
                        <span className="v-product-quality-table-span" style={{ width: 90 }}>
                            {data.specValue}
                        </span>
                    );
                },
                width: 90,
            },
            {
                title: lang.monitoringDescription,
                dataIndex: 'description',
                render: (item, data, index) => {
                    return (
                        <span className="v-product-quality-table-span" style={{ width: 200 }}>
                            {data.description}
                        </span>
                    );
                },
                width: 200,
            },
            {
                title: lang.maximal,
                dataIndex: 'maximal',
                sorter: (a, b) => a.maximal - b.maximal,
                render: (item, data, index) => {
                    return <span className="v-product-quality-table-span">{data.maximal}</span>;
                },
                width: 80,
            },
            {
                title: lang.minimal,
                dataIndex: 'minimal',
                sorter: (a, b) => a.minimal - b.minimal,
                render: (item, data, index) => {
                    return <span className="v-product-quality-table-span">{data.minimal}</span>;
                },
                width: 80,
            },
            {
                title: lang.range,
                dataIndex: 'range',
                sorter: (a, b) => a.range - b.range,
                render: (item, data, index) => {
                    return <span className="v-product-quality-table-span">{data.range}</span>;
                },
                width: 80,
            },
            {
                title: lang.average,
                dataIndex: 'average',
                sorter: (a, b) => a.average - b.average,
                render: (item, data, index) => {
                    return <span className="v-product-quality-table-span">{data.average}</span>;
                },
                width: 80,
            },
            {
                title: '6Sigma',
                dataIndex: 'sixSigma',
                sorter: (a, b) => a.sixSigma - b.sixSigma,
                render: (item, data, index) => {
                    return <span className="v-product-quality-table-span">{data.sixSigma}</span>;
                },
                width: 80,
            },
            {
                title: lang.cpValue,
                dataIndex: 'cp',
                sorter: (a, b) => a.cp - b.cp,
                render: (item, data, index) => {
                    return <span className="v-product-quality-table-span">{data.cp}</span>;
                },
                width: 80,
            },
            {
                title: lang.cpkValue,
                dataIndex: 'cpk',
                sorter: (a, b) => a.cpk - b.cpk,
                render: (item, data, index) => {
                    return <span className="v-product-quality-table-span">{data.cpk}</span>;
                },
                width: 80,
            },
            {
                title: lang.ppValue,
                dataIndex: 'pp',
                sorter: (a, b) => a.pp - b.pp,
                render: (item, data, index) => {
                    return <span className="v-product-quality-table-span">{data.pp}</span>;
                },
                width: 80,
            },
            {
                title: lang.ppkValue,
                dataIndex: 'ppk',
                sorter: (a, b) => a.ppk - b.ppk,
                render: (item, data, index) => {
                    return <span className="v-product-quality-table-span">{data.ppk}</span>;
                },
                width: 80,
            },
        ];
        cycles &&
            cycles.forEach((cycle) => {
                const divStyle = {
                    textAlign: 'center',
                    height: '35px',
                    width: '100%',
                };
                let date = cycle.startedAt ? DateTime.parse(cycle.startedAt).toString() : '';
                const titleHtml = (
                    <div style={divStyle}>
                        <span>{cycle.code}</span>
                        <br />
                        <span>{date}</span>
                    </div>
                );
                let columnsItem = {
                    title: titleHtml,
                    dataIndex: `deviation_${cycle.id}`,
                    render: (text, record, index) => {
                        const { us, ls, ur, lr } = record || {};
                        let currentBG = this.getBGColor(us, ls, ur, lr, text);
                        return (
                            <span className="v-product-quality-table-cycle-span" style={{ backgroundColor: currentBG }}>
                                {text}
                            </span>
                        );
                    },
                    width: 140,
                };
                columns.push(columnsItem);
                cycleObj['cycle_' + cycle.id] = true;
            });
        return { columns, cycleObj };
    }

    getBGColor(us, ls, ur, lr, value) {
        let bgColor = null;
        const subUS = us && us * 0.75;
        const subLS = ls && ls * 0.75;

        // TODO: MeasurementUncertainty功能实现

        if (value != null) {
            if (us != null && ls != null && ur != null && lr != null) {
                if (subUS >= value && value >= subLS) {
                    bgColor = webtop.getGreenColor();
                } else if ((subUS < value && value <= us) || (ls < value && value <= subLS)) {
                    bgColor = webtop.getYellowColor();
                } else if ((us < value && value <= ur) || (lr <= value && value < ls)) {
                    bgColor = webtop.getRedColor();
                } else if (ur < value || value < lr) {
                    bgColor = webtop.getPurpleColor();
                }
            } else if (us != null && ls != null && ur == null && lr == null) {
                if (subUS >= value && value >= subLS) {
                    bgColor = webtop.getGreenColor();
                } else if ((subUS < value && value <= us) || (ls < value && value <= subLS)) {
                    bgColor = webtop.getYellowColor();
                } else if (us < value || value < ls) {
                    bgColor = webtop.getRedColor();
                }
            } else if (us == null && ls == null && ur != null && lr != null) {
                if (ur >= value && value >= lr) {
                    bgColor = webtop.getGreenColor();
                } else if (ur < value || value < lr) {
                    bgColor = webtop.getPurpleColor();
                }
            }
        }
        return bgColor;
    }

    getMetricData(metrics, cycleObj) {
        const metricObj = {};
        metrics &&
            metrics.forEach((metric) => {
                let currentDimension = metricObj['dimension_' + metric.dimensionId];
                if (!currentDimension) {
                    currentDimension = {};
                }
                if (cycleObj['cycle_' + metric.cycleId] && currentDimension) {
                    currentDimension[`deviation_${metric.cycleId}`] = metric.deviation;
                }
                metricObj['dimension_' + metric.dimensionId] = currentDimension;
            });
        return metricObj;
    }
}

export default reduxUtility.connectComponent({
    component: ProductQualityTable,
    stateProps: ['lang'],
    actionProps: [],
});
