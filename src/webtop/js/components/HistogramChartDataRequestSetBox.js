/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Button, message } from 'antd';
import SelectPointsForm from './SelectPointsForm';
import SamplesSettingModal from './SamplesSettingModal';
import * as histogramApi from '../apis/histogramApi';

class HistogramChartDataRequestSetBox extends Component {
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
            dimensionName: null,
        };
    }

    render() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        const { selectPointsModalVisible, sampleSetModalVisible, sampleForm } = this.state;
        return (
            <ul className="v-ul-inline-block v-ul-height">
                <li className="v-toolbar">
                    <Button onClick={this.handleShowSelectPointsModalClick.bind(this)}>{lang.pointSelect}</Button>
                    <Button onClick={this.handleShowSetSampleModalClick.bind(this)}>{lang.sampleSet}</Button>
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
            this.getHistogramDataRequest();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    initStateSet(chartSet) {
        if (chartSet) {
            const { timeFrom, timeTo, codes, limit, dimensionId } = chartSet;
            this.setState({
                sampleForm: {
                    timeFrom: timeFrom || undefined,
                    timeTo: timeTo || undefined,
                    codes: codes || '',
                    limit: limit || 50,
                },
                dimensionIds: dimensionId ? [dimensionId] : null,
            });
        }
    }

    handleSelectedPointsOk(keys, rows = []) {
        this.setState({
            selectPointsModalVisible: false,
            dimensionName: rows[0] && rows[0].code,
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
        const options = {
            timeFrom: sampleForm.timeFrom,
            timeTo: sampleForm.timeTo,
            codes: sampleForm.codes,
            limit: sampleForm.limit,
            dimensionId: dimensionIds[0],
        };
        return options;
    }

    getHistogramDataRequest() {
        const options = this.setRequestArguments();
        if (!options) {
            return;
        }
        histogramApi
            .getHistogramData(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    const { onSubmit, chartSet } = this.props;
                    const { dimensionName } = this.state;
                    let newChartSet = Object.assign({}, options, { dimensionName });
                    if (chartSet) {
                        newChartSet = Object.assign({}, chartSet, newChartSet);
                    }
                    if (onSubmit) {
                        onSubmit({
                            chartSet: newChartSet,
                            histogram: body.histogram,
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
    component: HistogramChartDataRequestSetBox,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
