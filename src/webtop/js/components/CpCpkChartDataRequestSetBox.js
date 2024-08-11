/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Button, message } from 'antd';
import TimeConditionSetFormModal from './TimeConditionSetFormModal';
import CpCpkChartFormModal from './CpCpkChartFormModal';
import SixSigmaChartFormModal from './SixSigmaChartFormModal';
import * as dimensionRangeStatisticsApi from '../apis/dimensionRangeStatisticsApi';

class CpCpkChartDataRequestSetBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            timeConditionModalVisible: false,
            cpCpkModalVisible: false,
            sixSigmaModalVisible: false,
            timeCondition: {
                statisticPeriodType: 2,
                showType: 1,
                timeFrom: undefined,
                timeTo: undefined,
                subTimeFrom: undefined,
                subTimeTo: undefined,
            },
            cpCpkSetData: {
                reportStatType: 'Cp',
                showFormatter: 'percentage',
                isLabel: true,
            },
            thresholdSetData: {
                spec: 1,
                reject: 1.33,
            },
        };
    }

    render() {
        const { lang } = this.props;
        const { timeConditionModalVisible, timeCondition, cpCpkSetData, cpCpkModalVisible, thresholdSetData, thresholdModalVisible } = this.state;
        const thresholdSet = {
            sixSigmaReject: thresholdSetData.reject || 1.33,
            sixSigmaSpec: thresholdSetData.spec || 1,
        };
        return (
            <ul className="v-ul-inline-block v-ul-height">
                <li className="v-toolbar">
                    <Button onClick={this.handleShowSetTimeConditionModalClick.bind(this)}>{lang.timeConditionSet}</Button>
                    <Button onClick={this.handleShowSetCpCpkModalClick.bind(this)}>{lang.cpCpkSet}</Button>
                    <Button onClick={this.handleShowSetThresholdModalClick.bind(this)}>{lang.sixSigmaSet}</Button>
                    <TimeConditionSetFormModal
                        visible={timeConditionModalVisible}
                        onChange={this.getTimeConditionSetDataChange.bind(this)}
                        formData={timeCondition}
                        onShowModal={this.handleHideSetTimeConditionModalClick.bind(this)}
                    />
                    <CpCpkChartFormModal
                        visible={cpCpkModalVisible}
                        formData={cpCpkSetData}
                        onChange={this.getCpCpkSetDataChange.bind(this)}
                        onShowModal={this.handleHideSetCpCpkModalClick.bind(this)}
                    />
                    <SixSigmaChartFormModal
                        visible={thresholdModalVisible}
                        onChange={this.getThresholdSetDataChange.bind(this)}
                        onlyThreshold={true}
                        formData={thresholdSet}
                        onShowModal={this.handleHideSetThresholdModalClick.bind(this)}
                    />
                </li>
            </ul>
        );
    }

    componentWillMount() {
        const { chartSet } = this.props;
        this.initStateSet(chartSet);
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentDidUpdate(nextProps, nextState) {
        const { modelId } = this.props.params;
        const { timeCondition, cpCpkSetData, chartsData, subChartsData, thresholdSetData } = this.state;
        const isUpdateDom =
            timeCondition != nextState.timeCondition ||
            cpCpkSetData != nextState.cpCpkSetData ||
            thresholdSetData != nextState.thresholdSetData ||
            (nextProps.params && modelId != nextProps.params.modelId);
        if (isUpdateDom) {
            this.requestListCpPpReport();
        }
        const isUpdateData = chartsData != nextState.chartsData || subChartsData != nextState.subChartsData;
        if (isUpdateData) {
            const { onSubmit, chartSet } = this.props;
            let newChartSet = Object.assign({}, timeCondition, cpCpkSetData, thresholdSetData);
            if (chartSet) {
                newChartSet = Object.assign({}, chartSet, newChartSet);
            }

            if (onSubmit) {
                onSubmit({
                    chartSet: newChartSet,
                    chartsData: chartsData,
                    subChartsData: subChartsData,
                });
            }
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    initStateSet(chartSet) {
        if (chartSet) {
            const { showFormatter, reportStatType, isLabel, statisticPeriodType, showType, timeFrom, timeTo, subTimeFrom, subTimeTo, spec, reject } = chartSet;
            this.setState({
                timeCondition: {
                    statisticPeriodType: statisticPeriodType,
                    showType: showType,
                    timeFrom: timeFrom,
                    timeTo: timeTo,
                    subTimeFrom,
                    subTimeTo,
                },
                cpCpkSetData: {
                    reportStatType: reportStatType,
                    showFormatter: showFormatter,
                    isLabel: isLabel,
                },
                thresholdSetData: {
                    spec: spec || 1,
                    reject: reject || 1.33,
                },
            });
        }
    }

    handleShowSetThresholdModalClick() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            thresholdModalVisible: true,
        });
    }

    getThresholdSetDataChange(values) {
        this.setState({
            thresholdSetData: {
                spec: values.sixSigmaSpec,
                reject: values.sixSigmaReject,
            },
        });
    }

    handleHideSetThresholdModalClick(visible) {
        this.setState({
            thresholdModalVisible: visible,
        });
    }

    handleShowSetCpCpkModalClick() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            cpCpkModalVisible: true,
        });
    }

    handleHideSetCpCpkModalClick(visible) {
        this.setState({
            cpCpkModalVisible: visible,
        });
    }

    handleShowSetTimeConditionModalClick() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            timeConditionModalVisible: true,
        });
    }

    handleHideSetTimeConditionModalClick(visible) {
        this.setState({
            timeConditionModalVisible: visible,
        });
    }

    getTimeConditionSetDataChange(timeCondition) {
        this.setState({
            timeCondition: timeCondition,
        });
    }

    getCpCpkSetDataChange(cpCpkSetData) {
        this.setState({
            cpCpkSetData: cpCpkSetData,
        });
    }

    setRequestArguments(type) {
        const { modelId, regionId } = this.props.params;
        if (!modelId) {
            const { lang } = this.props;
            message.error(lang.noSelectedPart);
            return;
        }
        const { cpCpkSetData, timeCondition, thresholdSetData } = this.state;
        const { reportStatType } = cpCpkSetData;
        const { statisticPeriodType, showType, timeFrom, timeTo, subTimeFrom, subTimeTo } = timeCondition;
        const { spec, reject } = thresholdSetData;
        const rangeName = reportStatType ? reportStatType.toLocaleUpperCase() : reportStatType;
        const periodType = statisticPeriodType == 16 ? showType : statisticPeriodType;
        const ranges = [
            {
                name: `${spec}>${rangeName}`,
                lower: null,
                includeLower: false,
                upper: spec,
                includeUpper: false,
            },
            {
                name: `${reject}>${rangeName}≥${spec}`,
                lower: spec,
                includeLower: true,
                upper: reject,
                includeUpper: false,
            },
            {
                name: `${rangeName}≥${reject}`,
                lower: reject,
                includeLower: true,
                upper: null,
                includeUpper: false,
            },
        ];
        let options = {
            periodType: periodType,
            functionName: reportStatType,
            ranges: ranges,
            timeFrom: timeFrom,
            timeTo: timeTo,
            regionId: regionId,
            modelId: modelId,
        };
        if (type && type == 'sub') {
            options.periodType = statisticPeriodType == 2 ? 1 : 2;
            options.timeFrom = subTimeFrom;
            options.timeTo = subTimeTo;
        }
        return options;
    }

    requestListCpPpReport() {
        const options = this.setRequestArguments();
        if (!options) {
            return;
        }
        const { timeCondition } = this.state;
        const { statisticPeriodType } = timeCondition;
        if (!options.timeFrom || !options.timeTo) {
            return;
        }
        dimensionRangeStatisticsApi
            .listDimensionRangeStatistics(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        chartsData: body.rangeStatistics,
                    });
                    if (statisticPeriodType == 16) {
                        this.setState({
                            subChartsData: null,
                        });
                    }
                }
            })
            .then(() => {
                if (statisticPeriodType != 16) {
                    this.requestSubListCpPpReport();
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.props.setError(err);
                }
            });
    }

    requestSubListCpPpReport() {
        const options = this.setRequestArguments('sub');
        if (!options) {
            return;
        }
        dimensionRangeStatisticsApi
            .listDimensionRangeStatistics(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        subChartsData: body.rangeStatistics,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.props.setError(err);
                }
            });
    }
}

export default reduxUtility.connectComponent({
    component: CpCpkChartDataRequestSetBox,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
