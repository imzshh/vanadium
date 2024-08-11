/**
 * Created by benyue.liu on 2016/11/10.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Button, message } from 'antd';
import CiiChartFormModal from './CiiChartFormModal';
import * as ciiApi from '../apis/ciiApi';

class CiiChartDataRequestSetBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            ciiFormModalVisible: false,
            ciiChartSet: null,
        };
    }

    render() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        const { ciiFormModalVisible, ciiChartSet } = this.state;
        return (
            <ul className="v-ul-inline-block v-ul-height">
                <li className="v-toolbar">
                    <Button onClick={this.handleShowSetCiiChartModalClick.bind(this)}>{lang.ciiChartSet}</Button>
                    <CiiChartFormModal
                        visible={ciiFormModalVisible}
                        formData={ciiChartSet}
                        onChange={this.handleSureCiiFormSetData.bind(this)}
                        onShowModal={this.handleHideSetCiiChartModal.bind(this)}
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
        const { ciiChartSet } = this.state;
        if (ciiChartSet != nextState.ciiChartSet) {
            this.getCiiDataRequest();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    initStateSet(chartSet) {
        if (chartSet) {
            const { timeFrom, timeTo, statisticPeriodType, targetLineValue } = chartSet;
            this.setState({
                ciiChartSet: {
                    timeFrom,
                    timeTo,
                    statisticPeriodType,
                    targetLineValue,
                },
            });
        }
    }

    handleShowSetCiiChartModalClick() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            ciiFormModalVisible: true,
        });
    }

    handleSureCiiFormSetData(formData) {
        this.setState({
            ciiChartSet: formData,
        });
    }

    handleHideSetCiiChartModal(visible) {
        this.setState({
            ciiFormModalVisible: visible,
        });
    }

    setRequestArguments() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        const { ciiChartSet } = this.state;
        if (!ciiChartSet) {
            message.error(lang.inputTimeFirst);
            return;
        }
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        const { timeFrom, timeTo, statisticPeriodType } = ciiChartSet;
        if (!timeFrom || !timeTo) {
            message.error(lang.inputTimeFirst);
            return;
        }
        const options = {
            statisticPeriodType: statisticPeriodType,
            timeFrom: timeFrom,
            timeTo: timeTo,
            modelId: modelId,
        };
        return options;
    }

    getCiiDataRequest() {
        const options = this.setRequestArguments();
        if (!options) {
            return;
        }
        if (!options.timeFrom || !options.timeTo) {
            return;
        }
        ciiApi
            .getCiiReport(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    const { onSubmit, chartSet } = this.props;
                    const { ciiChartSet } = this.state;
                    let newChartSet = Object.assign({}, ciiChartSet);
                    if (chartSet) {
                        newChartSet = Object.assign({}, chartSet, ciiChartSet);
                    }
                    if (onSubmit) {
                        onSubmit({
                            chartSet: newChartSet,
                            ciiStatistics: body.statistics,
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
    component: CiiChartDataRequestSetBox,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
