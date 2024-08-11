/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Button, message } from 'antd';
import TimeConditionSetFormModal from './TimeConditionSetFormModal';
import SixSigmaChartFormModal from './SixSigmaChartFormModal';
import * as dimensionRangeStatisticsApi from '../apis/dimensionRangeStatisticsApi';

class SixSigmaChartDataRequestSetBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            timeConditionModalVisible: false,
            sixSigmaModalVisible: false,
            timeCondition: {
                statisticPeriodType: 2,
                showType: 1,
                timeFrom: undefined,
                timeTo: undefined,
                subTimeFrom: undefined,
                subTimeTo: undefined,
            },
            sixSigmaSetData: {
                showFormatter: 'percentage',
                sixSigmaSpec: 3,
                sixSigmaReject: 4,
            },
        };
    }

    render() {
        const { lang } = this.props;
        const { timeConditionModalVisible, timeCondition, sixSigmaModalVisible, sixSigmaSetData } = this.state;
        return (
            <ul className="v-ul-inline-block v-ul-height">
                <li className="v-toolbar">
                    <Button onClick={this.handleShowSetTimeConditionModalClick.bind(this)}>{lang.timeConditionSet}</Button>
                    <Button onClick={this.handleShowSetSixSigmaModalClick.bind(this)}>{lang.sixSigmaSet}</Button>
                    <TimeConditionSetFormModal
                        visible={timeConditionModalVisible}
                        onChange={this.getTimeConditionSetDataChange.bind(this)}
                        formData={timeCondition}
                        onShowModal={this.handleHideSetTimeConditionModalClick.bind(this)}
                    />
                    <SixSigmaChartFormModal
                        visible={sixSigmaModalVisible}
                        onChange={this.getSixSigmaSetDataChange.bind(this)}
                        formData={sixSigmaSetData}
                        onShowModal={this.handleHideSetSixSigmaModalClick.bind(this)}
                    />
                </li>
            </ul>
        );
    }

    componentWillMount() {
        const { chartSet, chartData } = this.props;
        this.initStateSet(chartSet, chartData);
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentDidUpdate(nextProps, nextState) {
        const { modelId } = this.props.params;
        const { timeCondition, sixSigmaSetData, chartsData, subChartsData } = this.state;
        const isUpdateDom =
            timeCondition != nextState.timeCondition ||
            sixSigmaSetData != nextState.sixSigmaSetData ||
            (nextProps.params && modelId != nextProps.params.modelId);
        if (isUpdateDom) {
            this.getSixSigmasData();
        }
        const isUpdateData = chartsData != nextState.chartsData || subChartsData != nextState.subChartsData;
        if (isUpdateData) {
            const { onSubmit, chartSet } = this.props;
            let newChartSet = Object.assign({}, timeCondition, sixSigmaSetData);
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

    initStateSet(chartSet, chartData) {
        if (chartSet) {
            const { statisticPeriodType, showType, timeFrom, timeTo, subTimeFrom, subTimeTo, showFormatter, sixSigmaSpec, sixSigmaReject } = chartSet;
            const { chartsData, subChartsData } = chartData || {};
            this.setState({
                chartsData,
                subChartsData,
                timeCondition: {
                    statisticPeriodType,
                    showType,
                    timeFrom,
                    timeTo,
                    subTimeFrom,
                    subTimeTo,
                },
                sixSigmaSetData: {
                    showFormatter,
                    sixSigmaSpec,
                    sixSigmaReject,
                },
            });
        }
    }

    handleShowSetSixSigmaModalClick() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            sixSigmaModalVisible: true,
        });
    }

    handleHideSetSixSigmaModalClick(visible) {
        this.setState({
            sixSigmaModalVisible: visible,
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

    getSixSigmaSetDataChange(sixSigmaSetData) {
        this.setState({
            sixSigmaSetData: sixSigmaSetData,
        });
    }

    setRequestArguments(type) {
        const { modelId, regionId } = this.props.params;
        if (!modelId) {
            const { lang } = this.props;
            message.error(lang.noSelectedPart);
            return;
        }
        const { sixSigmaSetData, timeCondition } = this.state;
        const { sixSigmaSpec, sixSigmaReject } = sixSigmaSetData;
        const { statisticPeriodType, timeFrom, showType, timeTo, subTimeFrom, subTimeTo } = timeCondition;
        const ranges = [
            {
                name: `${sixSigmaSpec}>6σ`,
                lower: null,
                includeLower: false,
                upper: sixSigmaSpec,
                includeUpper: false,
            },
            {
                name: `${sixSigmaReject}>6σ≥${sixSigmaSpec}`,
                lower: sixSigmaSpec,
                includeLower: true,
                upper: sixSigmaReject,
                includeUpper: false,
            },
            {
                name: `6σ≥${sixSigmaReject}`,
                lower: sixSigmaReject,
                includeLower: true,
                upper: null,
                includeUpper: false,
            },
        ];
        const periodType = statisticPeriodType == 16 ? showType : statisticPeriodType;
        const options = {
            timeFrom: timeFrom,
            timeTo: timeTo,
            modelId: modelId + '',
            regionId: regionId,
            periodType: periodType,
            functionName: 'SixSigma',
            ranges: ranges,
            dimensionCategories: [],
        };
        if (type && type == 'sub') {
            options.periodType = statisticPeriodType == 2 ? 1 : 2;
            options.timeFrom = subTimeFrom;
            options.timeTo = subTimeTo;
        }
        return options;
    }

    getSixSigmasData() {
        const options = this.setRequestArguments();
        if (!options) {
            return;
        }
        if (!options.timeFrom || !options.timeTo) {
            return;
        }
        const { timeCondition } = this.state;
        const { statisticPeriodType } = timeCondition;
        dimensionRangeStatisticsApi
            .listDimensionRangeStatistics(options)
            .then(({ response, body }) => {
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
                    this.getSubSixSigmasData();
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.props.setError(err);
                }
            });
    }

    getSubSixSigmasData() {
        const subOptions = this.setRequestArguments('sub');
        if (!subOptions) {
            return;
        }
        dimensionRangeStatisticsApi
            .listDimensionRangeStatistics(subOptions)
            .then(({ response, body }) => {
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
    component: SixSigmaChartDataRequestSetBox,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
