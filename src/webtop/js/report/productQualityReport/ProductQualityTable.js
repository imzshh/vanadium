/**
 * 地毯图组件
 * Created by benyue.liu on 2017/5/12.
 */
import React, { Component } from 'react';
import DateTime from '../../utilities/DateTime';
import * as objectUtility from '../../utilities/objectUtility';
import * as typeUtility from '../../utilities/typeUtility';
import * as rendererUtility from '../../utilities/rendererUtility';
import * as numberUtility from '../../utilities/numberUtility';
import * as toleranceUtility from '../../utilities/toleranceUtility';

import FontSizeControl from '../FontSizeControl';
import { Input } from 'antd';

// 地毯图
class ProductQualityTable extends Component {
    render() {
        const { data, title, componentState, dimensionIdsInRegion } = this.props;
        const isExportState = componentState == 'export';
        const { dimensions, cycles } = data || {};
        const dimensionCount = dimensionIdsInRegion ? dimensionIdsInRegion.length : dimensions ? dimensions.length : 0;
        const { columns, dataSource } = this.getDimensionData() || {};
        const tableHeadTd = [];
        const tableHeadTitleTd = [];
        const tableBodyTr = [];
        const tableFootReject = [],
            footReject = {};
        const tableFootSpec = [],
            footSpec = {};

        dataSource &&
            dataSource.sort((a, b) => {
                let result = b.reject - a.reject;
                if (result != 0) {
                    return result;
                }

                result = b.spec - a.spec;
                if (result != 0) {
                    return result;
                }

                if (b.function > a.function) {
                    return -1;
                } else if (b.function == a.function) {
                    return 0;
                } else {
                    return 1;
                }
            });
        let spliceLength = dataSource ? (dataSource.length > 20 ? 20 : dataSource.length) : 0;
        const topTwentyDataSource = dataSource && dataSource.length && dataSource.splice(0, spliceLength);
        topTwentyDataSource &&
            topTwentyDataSource.forEach((item) => {
                let { us, ls, ut, lt, key } = item || {};

                // TODO: MeasurementUncertainty功能实现

                const tdList = [];
                columns &&
                    columns.forEach((column, index) => {
                        const { dataIndex, width } = column || {};
                        let value = item[dataIndex];
                        let tdClassName;
                        switch (dataIndex) {
                            case 'reject':
                                tdClassName = 'v-td-bg-red';
                                break;
                            case 'spec':
                                tdClassName = 'v-td-bg-yellow';
                                break;
                            case 'maximal':
                                value = value && value > 0 ? `+${value}` : value;
                                break;
                            case 'minimal':
                                value = value && value > 0 ? `+${value}` : value;
                                break;
                            case 'average':
                                value = value && value > 0 ? `+${value}` : value;
                                break;
                            case 'sixSigma':
                                value = value && value > 0 ? `+${value}` : value;
                                break;
                        }
                        if (dataIndex.indexOf('cycle_') > -1) {
                            !footReject[dataIndex] && (footReject[dataIndex] = 0);
                            !footSpec[dataIndex] && (footSpec[dataIndex] = 0);
                            if (value != null) {
                                if (!typeUtility.isNullOrUndefined(us) && !typeUtility.isNullOrUndefined(ls)) {
                                    if (ut >= value && value >= lt) {
                                        tdClassName = 'v-td-bg-green';
                                    } else if ((ut < value && value <= us) || (ls <= value && value < lt)) {
                                        tdClassName = 'v-td-bg-yellow';
                                        footSpec[dataIndex] = footSpec[dataIndex] + 1;
                                    } else if (us < value || value < ls) {
                                        footReject[dataIndex] = footReject[dataIndex] + 1;
                                        tdClassName = 'v-td-bg-red';
                                    }
                                } else if (us != null && ls == null) {
                                    if (ut >= value) {
                                        tdClassName = 'v-td-bg-green';
                                    } else if (ut < value && value <= us) {
                                        tdClassName = 'v-td-bg-yellow';
                                        footSpec[dataIndex] = footSpec[dataIndex] + 1;
                                    } else if (us < value) {
                                        footReject[dataIndex] = footReject[dataIndex] + 1;
                                        tdClassName = 'v-td-bg-red';
                                    }
                                } else if (us == null && ls != null) {
                                    if (value >= lt) {
                                        tdClassName = 'v-td-bg-green';
                                    } else if (ls < value && value <= lt) {
                                        tdClassName = 'v-td-bg-yellow';
                                        footSpec[dataIndex] = footSpec[dataIndex] + 1;
                                    } else if (value < ls) {
                                        footReject[dataIndex] = footReject[dataIndex] + 1;
                                        tdClassName = 'v-td-bg-red';
                                    }
                                }
                            }
                            if (!typeUtility.isNullOrUndefined(value)) {
                                if (value > 0) {
                                    value = `+${rendererUtility.round(value, 2)}`;
                                } else {
                                    value = rendererUtility.round(value, 2);
                                }
                            }
                        }
                        tdList.push(
                            <td key={'value' + index} className={tdClassName}>
                                {isExportState ? value : <FontSizeControl size={9}>{value}</FontSizeControl>}
                            </td>,
                        );
                    });
                tableBodyTr.push(<tr key={key}>{tdList}</tr>);
            });
        columns &&
            columns.forEach((column, index) => {
                const { title, dataIndex, width } = column || {};
                if (index < 11) {
                    tableHeadTitleTd.push(
                        <td key={'title' + index}>
                            <div style={{ width: width }}>
                                <FontSizeControl size={10}>{title}</FontSizeControl>
                            </div>
                        </td>,
                    );
                } else {
                    tableHeadTd.push(
                        <td rowSpan={5} key={'td' + index}>
                            <div
                                style={{ width: width, height: isExportState ? '100%' : 100 }}
                                className={componentState == 'export' ? 'v-td-border-left' : ''}
                            >
                                <div style={{ whiteSpace: 'nowrap' }} className="v-sample-code-rotate">
                                    {title}
                                </div>
                            </div>
                        </td>,
                    );
                    tableFootReject.push(
                        <td key={'reject' + index} className="v-td-bg-red">
                            <FontSizeControl size={10}>{footReject[dataIndex]}</FontSizeControl>
                        </td>,
                    );
                    tableFootSpec.push(
                        <td key={'spec' + index} className="v-td-bg-yellow">
                            <FontSizeControl size={10}>{footSpec[dataIndex]}</FontSizeControl>
                        </td>,
                    );
                }
            });

        let firstSampleTime = '',
            lastSampleTime = '';
        if (cycles) {
            let cycleLength = cycles.length;
            const firstSample = cycles[0] || {};
            const lastSample = cycles[cycleLength - 1] || {};
            firstSampleTime = (firstSample.finishedAt && DateTime.parse(firstSample.finishedAt).toString()) || '';
            lastSampleTime = (lastSample.finishedAt && DateTime.parse(lastSample.finishedAt).toString()) || '';
        }

        return (
            <div className="v-table-wrapper v-background-color-white">
                <table className="v-product-quality-table">
                    {tableHeadTitleTd.length ? (
                        <thead className="v-product-quality-table-thead v-table-border-bottom">
                            <tr>
                                <td colSpan={11} rowSpan={4} className="v-relative-wrapper">
                                    <div className="v-relative-container" style={isExportState ? null : { height: 80 }}>
                                        <Input
                                            type="textarea"
                                            value={title}
                                            className="v-table-textarea v-text-center v-text-input v-produce-input-layout"
                                            autosize={{ maxRows: 1 }}
                                            onFocus={this.handleInputFocus.bind(this)}
                                            onBlur={this.handleInputBlur.bind(this)}
                                            onChange={this.handleTitleChange.bind(this)}
                                        />
                                        {componentState == 'view' || componentState == 'export' ? <div className="v-shade-container"></div> : ''}
                                        <div className="v-table-sample-time">
                                            <FontSizeControl size={8}>
                                                <span style={{ marginRight: 20 }}>{firstSampleTime ? `Form: ${firstSampleTime}` : ''}</span>
                                                <span>{lastSampleTime ? `To: ${lastSampleTime}` : ''}</span>
                                            </FontSizeControl>
                                        </div>
                                    </div>
                                </td>
                                {tableHeadTd}
                            </tr>
                            <tr />
                            <tr />
                            <tr />
                            <tr>{tableHeadTitleTd}</tr>
                        </thead>
                    ) : (
                        []
                    )}
                    <tbody className="v-product-quality-table-tbody v-table-border-bottom">{tableBodyTr}</tbody>
                    {tableFootSpec.length && tableFootReject.length ? (
                        <tfoot className="v-product-quality-table-tfoot">
                            <tr>
                                <td colSpan={4} />
                                <td className="v-td-bg-yellow">
                                    <FontSizeControl size={10}>B</FontSizeControl>
                                </td>
                                <td className="v-td-bg-yellow" colSpan={6}>
                                    <FontSizeControl size={10}>
                                        Number between 75% and tol for Each Sample from {dimensionCount} Functions {'>>>>'}
                                    </FontSizeControl>
                                </td>
                                {tableFootSpec}
                            </tr>
                            <tr>
                                <td colSpan={4} />
                                <td className="v-td-bg-red">
                                    <FontSizeControl size={10}>C</FontSizeControl>
                                </td>
                                <td className="v-td-bg-red" colSpan={6}>
                                    <FontSizeControl size={10}>
                                        Number Out of Tol for Each Sample from {dimensionCount} Functions {'>>>>'}
                                    </FontSizeControl>
                                </td>
                                {tableFootReject}
                            </tr>
                        </tfoot>
                    ) : (
                        []
                    )}
                </table>
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        return (
            nextProps.data != this.props.data ||
            nextProps.title != this.props.title ||
            nextProps.regionName != this.props.regionName ||
            nextProps.dimensionIdsInRegion != this.props.dimensionIdsInRegion
        );
    }

    handleInputFocus(e) {
        const { onFocus } = this.props;
        onFocus && onFocus(e);
    }

    handleInputBlur(e) {
        const { onBlur } = this.props;
        onBlur && onBlur(e);
    }

    handleTitleChange(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        let value = e.target.value;
        const { onChange } = this.props;
        onChange && onChange(value);
    }

    getDimensionData() {
        const { data, dimensionIdsInRegion } = this.props;
        if (!data) {
            return null;
        }
        const { dimensions, cycles, metrics } = data;
        const dataSource = [];
        const columns = this.getCycleData(cycles);
        dimensions &&
            dimensions.forEach((dimension) => {
                if (dimensionIdsInRegion && dimensionIdsInRegion.indexOf(dimension.id) === -1) {
                    return;
                }
                let { tolerances = [], statistic, metrics } = dimension;
                let dataSourceItem = {
                    key: dimension.id,
                    function: dimension.name,
                    dir: dimension.category,
                    description: dimension.description,
                    reject: 0,
                    spec: 0,
                    maximal: statistic.maximal ? objectUtility.toFixed(statistic.maximal, 2) : statistic.maximal,
                    minimal: statistic.minimal ? objectUtility.toFixed(statistic.minimal, 2) : statistic.minimal,
                    average: statistic.average ? objectUtility.toFixed(statistic.average, 2) : statistic.average,
                    sixSigma: statistic.sixSigma ? objectUtility.toFixed(statistic.sixSigma, 2) : statistic.sixSigma,
                };

                let us = null;
                let ls = null;
                let ut = null;
                let lt = null;
                tolerances.forEach((tolerance) => {
                    const value = tolerance.value ? tolerance.value : null;
                    if (tolerance.code == 'SpecUpper') {
                        us = value;
                    } else if (tolerance.code == 'SpecLower') {
                        ls = value;
                    }
                });

                lt = toleranceUtility.calcLowerTrend(ls, us);
                ut = toleranceUtility.calcUpperTrend(ls, us);

                dataSourceItem.us = us;
                dataSourceItem.ls = ls;
                dataSourceItem.ut = ut;
                dataSourceItem.lt = lt;

                if (metrics) {
                    metrics.forEach((metric) => {
                        dataSourceItem['cycle_' + metric.cycleId] = metric.deviation;
                    });
                    const { amountOutOfSpec, subAmountOutOfSpec } = this.getAmountOutOfSpecAndSub(dataSourceItem);
                    dataSourceItem.reject = amountOutOfSpec;
                    dataSourceItem.spec = subAmountOutOfSpec;
                }

                ls = ls != null ? (ls > 0 ? `+${ls}` : ls) : '--';
                us = us != null ? (us > 0 ? `+${us}` : us) : '--';
                dataSourceItem.tol = us + '/' + ls;
                dataSource.push(dataSourceItem);
            });
        return { dataSource, columns };
    }

    getCycleData(cycles) {
        const { lang } = this.props;
        let columns = [
            {
                title: 'C',
                dataIndex: 'reject',
                width: 15,
            },
            {
                title: 'B',
                dataIndex: 'spec',
                width: 15,
            },
            {
                title: 'Function',
                dataIndex: 'function',
                width: 50,
            },
            {
                title: 'Dir',
                dataIndex: 'dir',
                width: 15,
            },
            {
                title: 'Points',
                dataIndex: 'points',
                width: 80,
            },
            {
                title: 'Tols',
                dataIndex: 'tol',
                width: 60,
            },
            {
                title: 'Description',
                dataIndex: 'description',
                width: 150,
            },
            {
                title: 'Max',
                dataIndex: 'maximal',
                width: 25,
            },
            {
                title: 'Min',
                dataIndex: 'minimal',
                width: 25,
            },
            {
                title: 'Mean',
                dataIndex: 'average',
                width: 25,
            },
            {
                title: '6Sigma',
                dataIndex: 'sixSigma',
                width: 30,
            },
        ];
        cycles &&
            cycles.forEach((cycle) => {
                const { LifeStage, ProductSN } = (cycle.detail && cycle.detail.extraAttributes) || {};
                let title = cycle.code || cycle.name;
                if (LifeStage && ProductSN) {
                    title = `${LifeStage}-${ProductSN}`;
                } else if (LifeStage && !ProductSN) {
                    title = LifeStage;
                } else if (!LifeStage && ProductSN) {
                    title = ProductSN;
                }
                let columnsItem = {
                    title: title,
                    dataIndex: `cycle_${cycle.id}`,
                    width: 32,
                };
                columns.push(columnsItem);
            });
        return columns;
    }

    getAmountOutOfSpecAndSub(cyclesOfDimension) {
        let amountOutOfSpec = 0;
        let subAmountOutOfSpec = 0;
        let { ls, us, lt, ut } = cyclesOfDimension;
        cyclesOfDimension &&
            Object.keys(cyclesOfDimension).forEach((key) => {
                if (key.indexOf('cycle_') == -1) {
                    return;
                }
                const deviation = cyclesOfDimension[key];

                if (deviation != null) {
                    if (ls != null && us != null) {
                        if (deviation < ls || deviation > us) {
                            amountOutOfSpec++;
                        } else if (deviation < lt || deviation > ut) {
                            subAmountOutOfSpec++;
                        }
                    } else if (ls != null && us == null) {
                        if (ls > deviation) {
                            amountOutOfSpec++;
                        } else if (lt > deviation) {
                            subAmountOutOfSpec++;
                        }
                    } else if (ls == null && us != null) {
                        if (deviation > us) {
                            amountOutOfSpec++;
                        } else if (deviation > ut) {
                            subAmountOutOfSpec++;
                        }
                    }
                }
            });
        return { amountOutOfSpec, subAmountOutOfSpec };
    }
}

module.exports = ProductQualityTable;
