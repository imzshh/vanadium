/**
 * Created by benyue.liu on 2016/11/10.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Button, message } from 'antd';
import SamplesSettingModal from './SamplesSettingModal';
import ParetoChartFormModal from './ParetoChartFormModal';
import * as paretoApi from '../apis/paretoApi';

class ParetoChartDataRequestSetBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            paretoChartFormModalVisible: false,
            sampleSetModalVisible: false,
            sampleForm: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50,
            },
            paretoChartSet: null,
        };
    }

    render() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        const { paretoChartFormModalVisible, sampleSetModalVisible, sampleForm, paretoChartSet } = this.state;
        return (
            <ul className="v-ul-inline-block v-ul-height">
                <li className="v-toolbar">
                    <Button onClick={this.handleShowSetSampleModalClick.bind(this)}>{lang.sampleSet}</Button>
                    <Button onClick={this.handleShowSetParetoChartModalClick.bind(this)}>{lang.paretoChartSet}</Button>
                    <SamplesSettingModal
                        title={lang.changeSamplesSetting}
                        data={sampleForm}
                        visible={sampleSetModalVisible}
                        showContent={false}
                        onQuery={this.handleGetSampleFormData.bind(this)}
                        onShowModal={this.handleHideSampleSetModal.bind(this)}
                    />
                    <ParetoChartFormModal
                        visible={paretoChartFormModalVisible}
                        onChange={this.handleGetParetoChartSetFormData.bind(this)}
                        formData={paretoChartSet}
                        onShowModal={this.handleHideParetoChartFormModal.bind(this)}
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
        const { sampleForm, paretoChartSet } = this.state;
        const isUpdateDom = sampleForm != nextState.sampleForm || paretoChartSet != nextState.paretoChartSet;
        if (isUpdateDom) {
            this.getParetoDataRequest();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    initStateSet(chartSet) {
        if (chartSet) {
            const {
                statisticType,
                orderByDesc,
                displayLine,
                avgLine,
                rangeLine,
                sigmaLine,
                sixSigmaLine,
                cpLine,
                cpkLine,
                specLine,
                timeFrom,
                timeTo,
                codes,
                limit,
            } = chartSet;
            this.setState({
                sampleForm: {
                    timeFrom: timeFrom || undefined,
                    timeTo: timeTo || undefined,
                    codes: codes || '',
                    limit: limit || 50,
                },
                paretoChartSet: {
                    statisticType: statisticType,
                    displayLine: displayLine,
                    avgLine: avgLine,
                    rangeLine: rangeLine,
                    sigmaLine: sigmaLine,
                    sixSigmaLine: sixSigmaLine,
                    cpLine: cpLine,
                    cpkLine: cpkLine,
                    specLine: specLine,
                    orderByDesc: orderByDesc,
                },
            });
        }
    }

    handleShowSetParetoChartModalClick() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            paretoChartFormModalVisible: true,
        });
    }

    handleHideParetoChartFormModal(visible) {
        this.setState({
            paretoChartFormModalVisible: visible,
        });
    }

    handleGetParetoChartSetFormData(paretoChartSet) {
        this.setState({
            paretoChartSet: paretoChartSet,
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
        const { modelId } = this.props.params;
        const { sampleForm, paretoChartSet } = this.state;
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        if (!paretoChartSet) {
            message.error(lang.noSettingPareto);
            return;
        }
        const { statisticType, orderByDesc, displayLine, avgLine, rangeLine, sigmaLine, sixSigmaLine, cpLine, cpkLine, specLine } = paretoChartSet;
        const options = {
            timeFrom: sampleForm.timeFrom,
            timeTo: sampleForm.timeTo,
            codes: sampleForm.codes,
            limit: sampleForm.limit,
            orderByDesc: orderByDesc,
            statType: statisticType,
            displayLine: displayLine,
            modelId: modelId,
            avgLine: avgLine,
            rangeLine: rangeLine,
            sigmaLine: sigmaLine,
            sixSigmaLine: sixSigmaLine,
            cpLine: cpLine,
            cpkLine: cpkLine,
            specLine: specLine,
        };
        return options;
    }

    getParetoDataRequest() {
        const options = this.setRequestArguments();
        if (!options) {
            return;
        }
        paretoApi
            .getParetoReport(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    const { onSubmit, chartSet } = this.props;
                    const { paretoChartSet, sampleForm } = this.state;
                    let newChartSet = Object.assign({}, paretoChartSet, sampleForm, { statType: options.statType });
                    if (chartSet) {
                        newChartSet = Object.assign({}, chartSet, newChartSet);
                    }
                    if (onSubmit) {
                        onSubmit({
                            paretoItems: body.paretoItems,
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
    component: ParetoChartDataRequestSetBox,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
