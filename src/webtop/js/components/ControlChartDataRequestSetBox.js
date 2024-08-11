/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Button, message } from 'antd';
import SelectPointsForm from './SelectPointsForm';
import SamplesSettingModal from './SamplesSettingModal';
import ControlChartFormModal from './ControlChartFormModal';
import * as controlChartApi from '../apis/controlChartApi';

class ControlChartDataRequestSetBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectPointsModalVisible: false,
            sampleSetModalVisible: false,
            controlChartFormModalVisible: false,
            sampleForm: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50,
            },
            dimensionIds: null,
            dimensionName: null,
            controlChartSet: {
                controlChartModes: 'Average-Range',
                subGroupCapacity: 5,
            },
        };
    }

    render() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        const { selectPointsModalVisible, sampleSetModalVisible, sampleForm, controlChartFormModalVisible, controlChartSet } = this.state;
        return (
            <ul className="v-ul-inline-block v-ul-height">
                <li className="v-toolbar">
                    <Button onClick={this.handleShowSelectPointsModalClick.bind(this)}>{lang.pointSelect}</Button>
                    <Button onClick={this.handleShowSetSampleModalClick.bind(this)}>{lang.sampleSet}</Button>
                    <Button onClick={this.handleShowSetControlChartModalClick.bind(this)}>{lang.controlChartSet}</Button>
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
                    <ControlChartFormModal
                        visible={controlChartFormModalVisible}
                        onChange={this.handleGetControlChartSetFormData.bind(this)}
                        formData={controlChartSet}
                        onShowModal={this.handleHideControlChartFormModal.bind(this)}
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
        const { sampleForm, dimensionIds, controlChartSet } = this.state;
        const isUpdateDom = sampleForm != nextState.sampleForm || dimensionIds != nextState.dimensionIds || controlChartSet != nextState.controlChartSet;
        if (isUpdateDom) {
            this.getControlDataRequest();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    initStateSet(chartSet) {
        if (chartSet) {
            const { measuredAtFrom, measuredAtTo, codes, limit, controlChartModes, subGroupCapacity, dimensionId } = chartSet;
            this.setState({
                sampleForm: {
                    timeFrom: measuredAtFrom || undefined,
                    timeTo: measuredAtTo || undefined,
                    codes: codes || '',
                    limit: limit || 50,
                },
                dimensionIds: dimensionId ? [dimensionId] : null,
                controlChartSet: {
                    controlChartModes: controlChartModes,
                    subGroupCapacity: subGroupCapacity,
                },
            });
        }
    }

    handleShowSetControlChartModalClick() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            controlChartFormModalVisible: true,
        });
    }

    handleHideControlChartFormModal(visible) {
        this.setState({
            controlChartFormModalVisible: visible,
        });
    }

    handleGetControlChartSetFormData(controlChartSet) {
        this.setState({
            controlChartSet: controlChartSet,
        });
    }

    handleSelectedPointsOk(keys, items = []) {
        this.setState({
            selectPointsModalVisible: false,
            dimensionName: items[0] && items[0].code,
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
        const { sampleForm, dimensionIds, controlChartSet } = this.state;
        if (!dimensionIds || !dimensionIds.length) {
            message.error(lang.noPointSelect);
            return;
        }
        const { controlChartModes, subGroupCapacity } = controlChartSet;
        const options = {
            measuredAtFrom: sampleForm.timeFrom,
            measuredAtTo: sampleForm.timeTo,
            codes: sampleForm.codes,
            limit: sampleForm.limit,
            controlChartModes: controlChartModes,
            subGroupCapacity: subGroupCapacity,
            dimensionId: dimensionIds[0],
        };
        return options;
    }

    getControlDataRequest() {
        const options = this.setRequestArguments();
        if (!options) {
            return;
        }
        controlChartApi
            .getControlChartsData(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    const { onSubmit, chartSet } = this.props;
                    const { modelId } = this.props.params;
                    const { dimensionName } = this.state;
                    let newChartSet = Object.assign({}, options, { modelId, dimensionName });
                    if (chartSet) {
                        newChartSet = Object.assign({}, chartSet, options, { modelId, dimensionName });
                    }
                    if (onSubmit) {
                        onSubmit({
                            chartSet: newChartSet,
                            controlCharts: body.controlCharts,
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
    component: ControlChartDataRequestSetBox,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
