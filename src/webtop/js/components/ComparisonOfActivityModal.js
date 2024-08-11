/**
 * Created by Administrator on 2016-7-13.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Button, Table, Card, InputNumber, Modal, Spin, message } from 'antd';
import { listComparisonOfActivities, listDimensionMetricSet } from '../apis/activityApi';

import ComparisonOfActivityChart from './ComparisonOfActivityChart';
import ActivityModal from './ActivityModal';
import ModalControl from './ModalControl';

class ComparisonOfActivityModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            samples: 50,
            dimensionId: '',
            activity: props.activity,
            activityVisible: false,
            comparisons: null,
            chartsData: null,
        };
    }

    render() {
        const { lang, visible } = this.props;
        const { samples, comparisons, chartsData, activityVisible, activity } = this.state;
        const before = '(' + lang.before + ')';
        const after = '(' + lang.after + ')';
        const columns = [
            {
                title: lang.pointName,
                dataIndex: 'pointName',
                width: 120,
            },
            {
                title: lang.validSamplesCount + before,
                dataIndex: 'amountBefore',
                width: 120,
            },
            {
                title: lang.validSamplesCount + after,
                dataIndex: 'amountAfter',
                width: 120,
            },
            {
                title: lang.average + before,
                dataIndex: 'averageBefore',
                sorter: (a, b) => a.averageBefore - b.averageBefore,
                width: 120,
            },
            {
                title: lang.average + after,
                dataIndex: 'averageAfter',
                sorter: (a, b) => a.averageAfter - b.averageAfter,
                width: 120,
            },
            {
                title: lang.average + lang.diff,
                dataIndex: 'averageDiff',
                sorter: (a, b) => a.averageDiff - b.averageDiff,
                width: 120,
            },
            {
                title: 'σ' + before,
                dataIndex: 'sigmaBefore',
                sorter: (a, b) => a.sigmaBefore - b.sigmaBefore,
                width: 120,
            },
            {
                title: 'σ' + after,
                dataIndex: 'sigmaAfter',
                sorter: (a, b) => a.sigmaBefore - b.sigmaBefore,
                width: 120,
            },
            {
                title: 'σ' + lang.diff,
                dataIndex: 'sigmaDiff',
                sorter: (a, b) => a.sigmaDiff - b.sigmaDiff,
                width: 120,
            },
            {
                title: '6σ' + before,
                dataIndex: 'sixSigmaBefore',
                sorter: (a, b) => a.sixSigmaBefore - b.sixSigmaBefore,
                width: 120,
            },
            {
                title: '6σ' + after,
                dataIndex: 'sixSigmaAfter',
                sorter: (a, b) => a.sixSigmaAfter - b.sixSigmaAfter,
                width: 120,
            },
            {
                title: '6σ' + lang.diff,
                dataIndex: 'sixSigmaDiff',
                sorter: (a, b) => a.sixSigmaDiff - b.sixSigmaDiff,
                width: 120,
            },
            {
                title: 'CP' + before,
                dataIndex: 'cpBefore',
                sorter: (a, b) => a.cpBefore - b.cpBefore,
                width: 120,
            },
            {
                title: 'CP' + after,
                dataIndex: 'cpAfter',
                sorter: (a, b) => a.cpAfter - b.cpAfter,
                width: 120,
            },
            {
                title: 'CP' + lang.diff,
                dataIndex: 'cpDiff',
                sorter: (a, b) => a.cpDiff - b.cpDiff,
                width: 120,
            },
            {
                title: 'CPK' + before,
                dataIndex: 'cpkBefore',
                sorter: (a, b) => a.cpkBefore - b.cpkBefore,
                width: 120,
            },
            {
                title: 'CPK' + after,
                dataIndex: 'cpkAfter',
                sorter: (a, b) => a.cpkAfter - b.cpkAfter,
                width: 120,
            },
            {
                title: 'CPK' + lang.diff,
                dataIndex: 'cpkDiff',
                sorter: (a, b) => a.cpkDiff - b.cpkDiff,
                width: 120,
            },
            {
                title: 'PP' + before,
                dataIndex: 'ppBefore',
                sorter: (a, b) => a.ppBefore - b.ppBefore,
                width: 120,
            },
            {
                title: 'PP' + after,
                dataIndex: 'ppAfter',
                sorter: (a, b) => a.ppAfter - b.ppAfter,
                width: 120,
            },
            {
                title: 'PP' + lang.diff,
                dataIndex: 'ppDiff',
                sorter: (a, b) => a.ppDiff - b.ppDiff,
                width: 120,
            },
            {
                title: 'PPK' + before,
                dataIndex: 'ppkBefore',
                sorter: (a, b) => a.ppkBefore - b.ppkBefore,
                width: 120,
            },
            {
                title: 'PPK' + after,
                dataIndex: 'ppkAfter',
                sorter: (a, b) => a.ppkAfter - b.ppkAfter,
                width: 120,
            },
            {
                title: 'PPK' + lang.diff,
                dataIndex: 'ppkDiff',
                sorter: (a, b) => a.ppkDiff - b.ppkDiff,
                width: 120,
            },
            {
                title: lang.minimal + before,
                dataIndex: 'minimalBefore',
                sorter: (a, b) => a.minimalBefore - b.minimalBefore,
                width: 120,
            },
            {
                title: lang.minimal + after,
                dataIndex: 'minimalAfter',
                sorter: (a, b) => a.minimalAfter - b.minimalAfter,
                width: 120,
            },
            {
                title: lang.minimal + lang.diff,
                dataIndex: 'minimalDiff',
                sorter: (a, b) => a.minimalDiff - b.minimalDiff,
                width: 120,
            },
            {
                title: lang.maximal + before,
                dataIndex: 'maximalBefore',
                sorter: (a, b) => a.maximalBefore - b.maximalBefore,
                width: 120,
            },
            {
                title: lang.maximal + after,
                dataIndex: 'maximalAfter',
                sorter: (a, b) => a.maximalAfter - b.maximalAfter,
                width: 120,
            },
            {
                title: lang.maximal + lang.diff,
                dataIndex: 'maximalDiff',
                sorter: (a, b) => a.maximalDiff - b.maximalDiff,
                width: 120,
            },
            {
                title: lang.range + before,
                dataIndex: 'rangeBefore',
                sorter: (a, b) => a.rangeBefore - b.rangeBefore,
                width: 120,
            },
            {
                title: lang.range + after,
                dataIndex: 'rangeAfter',
                sorter: (a, b) => a.rangeAfter - b.rangeAfter,
                width: 120,
            },
            {
                title: lang.range + lang.diff,
                dataIndex: 'rangeDiff',
                sorter: (a, b) => a.rangeDiff - b.rangeDiff,
                width: 120,
            },
            {
                title: lang.percentageOfPass + before,
                dataIndex: 'percentageInSpecBefore',
                sorter: (a, b) => a.percentageInSpecBefore - b.percentageInSpecBefore,
                width: 120,
            },
            {
                title: lang.percentageOfPass + after,
                dataIndex: 'percentageInSpecAfter',
                sorter: (a, b) => a.percentageInSpecAfter - b.percentageInSpecAfter,
                width: 120,
            },
            {
                title: lang.percentageOfPass + lang.diff,
                dataIndex: 'percentageInSpecDiff',
                sorter: (a, b) => a.percentageInSpecDiff - b.percentageInSpecDiff,
                width: 120,
            },
        ];

        const dataSource = this.getDataSource(comparisons);

        const pagination = {
            pageSize: 50,
            total: dataSource.length,
        };
        let tableStyle = 'v-hide-div',
            spinStyle = 'v-init-loading';
        if (comparisons) {
            tableStyle = '';
            spinStyle = 'v-hide-div';
        }
        let tableParams = {
            columns: columns,
            dataSource: [],
        };
        const xLength = columns.length * 120;
        if (dataSource && dataSource.length) {
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                scroll: { x: xLength, y: 400 },
                bodyStyle: { height: 400 },
                pagination: pagination,
            };
        }
        return (
            <ModalControl
                maskClosable={false}
                footer={null}
                title={lang.contrastInfo}
                onCancel={this.handleCancelModal.bind(this)}
                visible={visible}
                width={800}
            >
                <ul className="v-activity-ul">
                    <li>{lang.samplesCount}:</li>
                    <li>
                        <InputNumber value={samples} style={{ margin: '0 3px' }} onChange={this.handleSamplesChange.bind(this)} />
                    </li>
                    <li>
                        <Button type="primary" onClick={this.handleQueryClick.bind(this)}>
                            {lang.query}
                        </Button>
                    </li>
                    <li>
                        <Button type="button" onClick={this.handleBtnExportClick.bind(this)}>
                            {lang.export}
                        </Button>
                    </li>
                </ul>
                <Card>
                    {chartsData ? (
                        <ComparisonOfActivityChart data={chartsData} animation={false} chartType="bar" onClick={this.handleChartClick.bind(this)} />
                    ) : (
                        <div style={{ height: 300, textAlign: 'center', paddingTop: 145 }}>{comparisons ? <Spin /> : ''}</div>
                    )}
                    <ActivityModal visible={activityVisible} data={activity} onCancel={this.handleIsShowActivityModal.bind(this)} />
                </Card>
                <div className={spinStyle} style={{ height: '400px' }}>
                    <Spin /> {lang.loading}
                </div>
                <div className={tableStyle}>
                    <Table {...tableParams} onRowClick={this.handleGetTableRowData.bind(this)} rowClassName={this.settingRowStyle.bind(this)} size="middle" />
                </div>
            </ModalControl>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentDidUpdate(nextProps, nextState) {
        const { visible, activity } = this.props;
        const { id } = activity || {};
        const nextActivity = nextProps.activity || {};
        const { samples } = this.state;
        const isUpdateTable = visible && (nextState.samples != samples || nextProps.visible != visible || nextActivity.id != id);
        if (isUpdateTable) {
            this.getComparisonsData();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleIsShowActivityModal() {
        this.setState({
            activityVisible: false,
        });
    }

    handleChartClick(data) {
        this.setState({
            activityVisible: data.visible,
            activity: data.activity,
        });
    }

    settingRowStyle(value) {
        const { dimensionId } = this.state;
        let className = '';
        if (dimensionId == value.key) {
            className = 'v-table-tr';
        }
        return className;
    }

    getPointsData() {
        const { activity, partId, regionId, lang } = this.props;
        const { samples } = this.state;
        if (!activity || !activity.id) {
            message.error(lang.noSelectedActivity);
            return null;
        }
        if (!partId) {
            message.error(lang.noSelectedPart);
            return null;
        }
        return {
            backtracking: samples,
            activityId: activity.id,
            regionId: regionId,
            modelId: partId,
        };
    }

    getComparisonsData() {
        let options = this.getPointsData();
        if (!options) {
            return;
        }
        let dimensionId;
        this.setState(
            {
                dimensionId: '',
                comparisons: null,
                chartsData: null,
            },
            () => {
                listComparisonOfActivities(options)
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            const comparisons = body.comparisons;
                            if (comparisons && comparisons[0] && comparisons[0].dimension) {
                                dimensionId = comparisons[0].dimension.id;
                            }
                            this.setState({
                                comparisons: comparisons,
                                dimensionId: dimensionId,
                            });
                        }
                    })
                    .then(() => {
                        this.getDimensionMetricSetData(dimensionId);
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.props.setError(err);
                        }
                    });
            },
        );
    }

    handleQueryClick() {
        this.getComparisonsData();
    }

    handleBtnExportClick() {
        var options = this.getPointsData();
        var url = '/export/activityDimensionStatisticComparisons?' + objectUtility.serializeToFormUrlencoded(options);
        webtopUtility.openDownloadURL(url);
    }

    handleGetTableRowData(data) {
        this.setState(
            {
                dimensionId: data.key,
                chartsData: null,
            },
            () => {
                this.getDimensionMetricSetData(data.key);
            },
        );
    }

    getDimensionMetricSetData(dimensionId) {
        const { activity } = this.props;
        const { samples } = this.state;
        if (!dimensionId || !activity) {
            return;
        }
        let options = {
            activityId: activity.id,
            dimensionId: dimensionId,
            Backtracking: samples,
        };
        listDimensionMetricSet(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        chartsData: body,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.props.setError(err);
                }
            });
    }

    getDataSource(data) {
        let dataSource = [];
        const list = ['amount', 'average', 'sigma', 'sixSigma', 'cp', 'cpk', 'pp', 'ppk', 'minimal', 'maximal', 'range', 'percentageInSpec'];
        if (data) {
            data.forEach((comparison) => {
                let dimension = comparison.dimension;
                let obj = {
                    key: dimension.id,
                    pointName: dimension.name,
                };
                list.forEach((val) => {
                    if (val == 'amount') {
                        obj[val + 'Before'] = comparison.before[val] ? objectUtility.toFixed(comparison.before[val], 2) : '';
                        obj[val + 'After'] = comparison.after[val] ? objectUtility.toFixed(comparison.after[val], 2) : '';
                    } else {
                        obj[val + 'Before'] = comparison.before[val] ? objectUtility.toFixed(comparison.before[val], 2) : '';
                        obj[val + 'After'] = comparison.after[val] ? objectUtility.toFixed(comparison.after[val], 2) : '';
                        obj[val + 'Diff'] = comparison.diff[val] ? objectUtility.toFixed(comparison.diff[val], 2) : '';
                    }
                });
                dataSource.push(obj);
            });
        }
        return dataSource;
    }

    handleSamplesChange(value) {
        this.setState({
            samples: value,
        });
    }

    handleCancelModal() {
        const { onCancel } = this.props;
        onCancel && onCancel();
    }
}

export default reduxUtility.connectComponent({
    component: ComparisonOfActivityModal,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
