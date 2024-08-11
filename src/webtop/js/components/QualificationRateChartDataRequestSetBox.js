/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Button, message } from 'antd';
import SamplesSettingModal from './SamplesSettingModal';
import QualificationRateFormModal from './QualificationRateFormModal';
import * as qualificationApi from '../apis/qualificationRateApi';

class QualificationRateChartDataRequestSetBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            sampleSetModalVisible: false,
            qualificationRateFormModalVisible: false,
            sampleForm: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50,
            },
            qualificationRateChartSet: null,
        };
    }

    render() {
        const { lang } = this.props;
        const { sampleSetModalVisible, sampleForm, qualificationRateFormModalVisible, qualificationRateChartSet } = this.state;
        return (
            <ul className="v-ul-inline-block v-ul-height">
                <li className="v-toolbar">
                    <Button onClick={this.handleShowSetSampleModalClick.bind(this)}>{lang.sampleSet}</Button>
                    <Button onClick={this.handleShowSetQualificationRateChartModalClick.bind(this)}>{lang.percentageOfPassSet}</Button>
                    <SamplesSettingModal
                        title={lang.changeSamplesSetting}
                        data={sampleForm}
                        visible={sampleSetModalVisible}
                        showContent={false}
                        onQuery={this.handleGetSampleFormData.bind(this)}
                        onShowModal={this.handleHideSampleSetModal.bind(this)}
                    />
                    <QualificationRateFormModal
                        visible={qualificationRateFormModalVisible}
                        onShowModal={this.handleHideSetQualificationRateChartModalClick.bind(this)}
                        formData={qualificationRateChartSet}
                        onChange={this.handleSureQualificationRateChartSet.bind(this)}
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
        const { sampleForm, qualificationRateChartSet } = this.state;
        const isUpdateDom = sampleForm != nextState.sampleForm || qualificationRateChartSet != nextState.qualificationRateChartSet;
        if (isUpdateDom) {
            this.getTendencyDataRequest();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    initStateSet(chartSet) {
        if (chartSet) {
            const {
                timeFrom,
                timeTo,
                codes,
                limit,
                reportGroupType,
                isTrendSelected,
                isRejectSelected,
                isSpecSelected,
                isUndeterminedSelected,
                period,
                showType,
                periodDate,
            } = chartSet;
            this.setState({
                sampleForm: {
                    timeFrom: timeFrom || undefined,
                    timeTo: timeTo || undefined,
                    codes: codes || '',
                    limit: limit || 50,
                },
                qualificationRateChartSet: {
                    reportGroupType,
                    isTrendSelected,
                    isRejectSelected,
                    isSpecSelected,
                    isUndeterminedSelected,
                    period,
                    showType,
                    periodDate,
                },
            });
        }
    }

    handleSureQualificationRateChartSet(data) {
        this.setState({
            qualificationRateChartSet: data,
        });
    }

    handleShowSetQualificationRateChartModalClick() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            qualificationRateFormModalVisible: true,
        });
    }

    handleHideSetQualificationRateChartModalClick(visible) {
        this.setState({
            qualificationRateFormModalVisible: visible,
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
        const { sampleForm, qualificationRateChartSet } = this.state;
        if (!qualificationRateChartSet) {
            return;
        }
        const { modelId } = this.props.params;
        if (!modelId) {
            message.error(lang.pleaseSelectRelevantDevice);
            return;
        }
        let periodDate = qualificationRateChartSet.periodDate;
        if (periodDate) {
            periodDate = new Date(periodDate);
        }
        const options = {
            reportGroupType: qualificationRateChartSet.reportGroupType,
            limit: sampleForm.limit,
            codes: sampleForm.codes,
            beginTime: periodDate,
            reportDurationType: qualificationRateChartSet.period,
            modelId: modelId,
            isTrendSelected: qualificationRateChartSet.isTrendSelected,
            isSpecSelected: qualificationRateChartSet.isSpecSelected,
            isRejectSelected: qualificationRateChartSet.isRejectSelected,
            isUndeterminedSelected: qualificationRateChartSet.isUndeterminedSelected,
            timeFrom: sampleForm.timeFrom,
            timeTo: sampleForm.timeTo,
        };
        return options;
    }

    getQualificationRateRequest() {
        const options = this.setRequestArguments();
        if (!options) {
            return;
        }
        if (options.reportGroupType == 'period' && !options.beginTime) {
            return;
        }
        qualificationApi
            .getQualificationRate(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    const { onSubmit, chartSet } = this.props;
                    const { sampleForm, qualificationRateChartSet } = this.state;
                    let newChartSet = Object.assign({}, sampleForm, qualificationRateChartSet, {
                        reportDurationType: options.reportDurationType,
                        beginTime: options.beginTime,
                    });
                    if (chartSet) {
                        newChartSet = Object.assign({}, chartSet, newChartSet);
                    }
                    if (onSubmit) {
                        onSubmit({
                            chartSet: newChartSet,
                            metricSet: body.qualityStatistics,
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
    component: QualificationRateChartDataRequestSetBox,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
