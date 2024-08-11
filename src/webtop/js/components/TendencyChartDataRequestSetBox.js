/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Button, message } from 'antd';
import SelectPointsForm from './SelectPointsForm';
import SamplesSettingModal from './SamplesSettingModal';
import TendencyChartFormModal from './TendencyChartFormModal';
import * as metricSetApi from '../apis/metricSetApi';

class TendencyChartDataRequestSetBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectPointsModalVisible: false,
            sampleSetModalVisible: false,
            tendencyChartFormModalVisible: false,
            sampleForm: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50,
            },
            dimensionIds: null,
            dimensionName: null,
            metricSet: null,
            tendencyChartSet: {
                chartType: 'line',
                valueType: 'deviation',
                isShowNullValue: false,
            },
        };
    }

    render() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        const { selectPointsModalVisible, sampleSetModalVisible, sampleForm, tendencyChartFormModalVisible, tendencyChartSet } = this.state;
        return (
            <ul className="v-ul-inline-block v-ul-height">
                <li className="v-toolbar">
                    <Button onClick={this.handleShowSelectPointsModalClick.bind(this)}>{lang.pointSelect}</Button>
                    <Button onClick={this.handleShowSetSampleModalClick.bind(this)}>{lang.sampleSet}</Button>
                    <Button onClick={this.handleShowSetTendencyChartModalClick.bind(this)}>{lang.tendencyChartSet}</Button>
                    <SelectPointsForm
                        type="radio"
                        visible={selectPointsModalVisible}
                        partId={modelId}
                        onSelect={this.handleSelectedPointsOk.bind(this)}
                        onCancel={this.handleHideSelectPointsModal.bind(this)}
                    />
                    <SamplesSettingModal
                        title={lang.changeSamplesSetting}
                        data={sampleForm}
                        visible={sampleSetModalVisible}
                        showContent={false}
                        onQuery={this.handleGetSampleFormData.bind(this)}
                        onShowModal={this.handleHideSampleSetModal.bind(this)}
                    />
                    <TendencyChartFormModal
                        visible={tendencyChartFormModalVisible}
                        onChange={this.handleGetTendencyChartSetFormData.bind(this)}
                        formData={tendencyChartSet}
                        onShowModal={this.handleHideTendencyChartFormModal.bind(this)}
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
        const { sampleForm, dimensionIds, tendencyChartSet, metricSet, dimensionName } = this.state;
        const isUpdateDom = sampleForm != nextState.sampleForm || dimensionIds != nextState.dimensionIds;
        if (isUpdateDom) {
            this.getTendencyDataRequest();
        }
        if (tendencyChartSet != nextState.tendencyChartSet) {
            const { onSubmit, chartSet } = this.props;
            let newChartSet = Object.assign({}, sampleForm, tendencyChartSet, { dimensionIds: dimensionIds, dimensionName });
            if (chartSet) {
                newChartSet = Object.assign({}, chartSet, newChartSet);
            }
            if (onSubmit) {
                onSubmit({
                    metricSet: metricSet,
                    chartSet: newChartSet,
                });
            }
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    initStateSet(chartSet, chartData) {
        if (chartSet) {
            const { timeFrom, timeTo, codes, limit, chartType, valueType, isShowNullValue, dimensionIds } = chartSet;
            this.setState({
                sampleForm: {
                    timeFrom: timeFrom || undefined,
                    timeTo: timeTo || undefined,
                    codes: codes || '',
                    limit: limit || 50,
                },
                dimensionIds: dimensionIds,
                metricSet: chartData,
                tendencyChartSet: {
                    chartType,
                    valueType,
                    isShowNullValue,
                },
            });
        }
    }

    handleShowSetTendencyChartModalClick() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            tendencyChartFormModalVisible: true,
        });
    }

    handleHideTendencyChartFormModal(visible) {
        this.setState({
            tendencyChartFormModalVisible: visible,
        });
    }

    handleGetTendencyChartSetFormData(tendencyChartSet) {
        this.setState({
            tendencyChartSet: tendencyChartSet,
        });
    }

    handleSelectedPointsOk(keys, rows = []) {
        const dimensionObj = rows[0] || {};
        this.setState({
            selectPointsModalVisible: false,
            dimensionName: dimensionObj.code,
            dimensionIds: keys,
        });
    }

    handleHideSelectPointsModal() {
        this.setState({
            selectPointsModalVisible: false,
        });
    }

    handleShowSelectPointsModalClick(e) {
        const { modelId } = this.props.params;
        if (!modelId) {
            const { lang } = this.props;
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            selectPointsModalVisible: true,
        });
    }

    handleShowSetSampleModalClick() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            sampleSetModalVisible: true,
        });
    }

    handleGetSampleFormData(data) {
        this.setState({
            sampleForm: data,
        });
    }

    handleHideSampleSetModal(visible) {
        this.setState({
            sampleSetModalVisible: visible,
        });
    }

    setRequestArguments() {
        const { lang } = this.props;
        const { sampleForm, dimensionIds } = this.state;
        if (!dimensionIds || !dimensionIds.length) {
            message.error(lang.noPointSelect);
            return;
        }
        const dimensionId = dimensionIds[0];
        const options = {
            timeFrom: sampleForm.timeFrom,
            timeTo: sampleForm.timeTo,
            codes: sampleForm.codes,
            limit: sampleForm.limit,
            dimensionIds: [dimensionId],
            includeDimensionStatistic: true,
        };
        return options;
    }

    getTendencyDataRequest() {
        const options = this.setRequestArguments();
        if (!options) {
            return;
        }
        metricSetApi
            .getMetricSet(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    const { onSubmit, chartSet } = this.props;
                    const { tendencyChartSet, sampleForm, dimensionName } = this.state;
                    let newChartSet = Object.assign({}, tendencyChartSet, sampleForm, { dimensionIds: options.dimensionIds, dimensionName });
                    if (chartSet) {
                        newChartSet = Object.assign({}, chartSet, newChartSet);
                    }
                    this.setState(
                        {
                            metricSet: body.metricSet,
                        },
                        () => {
                            if (onSubmit) {
                                onSubmit({
                                    metricSet: body.metricSet,
                                    chartSet: newChartSet,
                                });
                            }
                        },
                    );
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
    component: TendencyChartDataRequestSetBox,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
