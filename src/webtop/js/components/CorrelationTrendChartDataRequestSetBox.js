/**
 * Created by benyue.liu on 2016/11/10.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Button, Checkbox, message } from 'antd';
import SelectPointsForm from './SelectPointsForm';
import SamplesSettingModal from './SamplesSettingModal';
import * as correlationApi from '../apis/correlationApi';

class CorrelationTrendChartDataRequestSetBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectPointsModalVisible: false,
            sampleSetModalVisible: false,
            sampleForm: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50,
            },
            dimensionIds: null,
            isShowEmpty: true,
        };
    }

    render() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        const { selectPointsModalVisible, sampleSetModalVisible, sampleForm, isShowEmpty } = this.state;
        return (
            <ul className="v-ul-inline-block v-ul-height">
                <li className="v-toolbar">
                    <Button onClick={this.handleShowSelectPointsModalClick.bind(this)}>{lang.pointSelect}</Button>
                    <Button onClick={this.handleShowSetSampleModalClick.bind(this)}>{lang.sampleSet}</Button>
                    <SelectPointsForm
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
                </li>
                <li>
                    <Checkbox checked={isShowEmpty} onChange={this.handleIsShowNullValueChange.bind(this)}>
                        {lang.isShowNullValue}
                    </Checkbox>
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
        const { sampleForm, dimensionIds } = this.state;
        const isUpdateDom = sampleForm != nextState.sampleForm || dimensionIds != nextState.dimensionIds;
        if (isUpdateDom) {
            this.getCorrelationTendencyDataRequest();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    initStateSet(chartSet) {
        if (chartSet) {
            const { timeFrom, timeTo, codes, limit, dimensionIds, isShowEmpty } = chartSet;
            this.setState({
                sampleForm: {
                    timeFrom: timeFrom,
                    timeTo: timeTo,
                    codes: codes,
                    limit: limit,
                },
                dimensionIds: dimensionIds,
                isShowEmpty: isShowEmpty,
            });
        }
    }

    handleSelectedPointsOk(keys) {
        this.setState({
            selectPointsModalVisible: false,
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

    handleIsShowNullValueChange(e) {
        this.setState({
            isShowEmpty: e.target.checked,
        });
    }

    setRequestArguments() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        const { sampleForm, dimensionIds } = this.state;
        if (!dimensionIds || !dimensionIds.length) {
            message.error(lang.noPointSelect);
            return;
        }
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        const options = {
            timeFrom: sampleForm.timeFrom,
            timeTo: sampleForm.timeTo,
            codes: sampleForm.codes,
            limit: sampleForm.limit,
            dimensionIds: dimensionIds,
            modelId: modelId,
            includeMetricSet: true,
            diligentMode: false,
        };
        return options;
    }

    getCorrelationTendencyDataRequest() {
        const options = this.setRequestArguments();
        if (!options) {
            return;
        }
        if (!options.limit && (!options.timeFrom || !options.timeTo)) {
            return;
        }
        correlationApi
            .getCorrelationMatrixData(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    const { onSubmit, chartSet } = this.props;
                    const { isShowEmpty } = this.state;
                    let newChartSet = Object.assign({}, options, { isShowEmpty });
                    if (chartSet) {
                        newChartSet = Object.assign({}, chartSet, options, { isShowEmpty });
                    }
                    if (onSubmit) {
                        onSubmit({
                            metricSet: body.metricSet,
                            chartSet: newChartSet,
                        });
                    }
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
    component: CorrelationTrendChartDataRequestSetBox,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
