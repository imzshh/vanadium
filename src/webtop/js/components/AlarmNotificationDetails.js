/**
 * Created by benyue.liu on 2017/4/10.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import { Link } from 'react-router';
import * as notificationApi from '../apis/notificationApi';
import { Button, Menu, Icon, Row, Col, message } from 'antd';

class AlarmNotificationDetails extends Component {
    constructor(props) {
        super(props);
        this.state = {
            alarmReport: null,
        };
    }

    render() {
        const { lang, params } = this.props;
        const { alarmReport } = this.state;
        const { detail, createdAt } = params || {};
        const { alarmRuleName, modelCode, cycleCode, modelId, cycleId } = detail || {};
        const { alarmDimensions, alarmCount } = this.parseAlarmReport(alarmReport);
        return (
            <div className="v-notification-details">
                <ul className="v-notification-details-title">
                    <li>
                        <span>{lang.sampleCode}：</span>
                        <Link to={`/parts/${modelId}/samples/sampleDetail/${cycleId}`}>{cycleCode}</Link>
                    </li>
                    <li>
                        <span>{lang.occurrenceTime}：</span>
                        {createdAt ? DateTime.parse(createdAt).toString() : ''}
                    </li>
                    <li>
                        <span>{lang.part}：</span>
                        <Link to={`/parts/${modelId}/pointChart`}>{modelCode}</Link>
                    </li>
                    <li>
                        <span>{lang.alarmRule}：</span>
                        {alarmRuleName}
                    </li>
                </ul>
                <div className="v-alarm-notification-sub-title">{lang.abnormalDimensions(alarmCount || 0)}</div>
                <div className="v-alarm-notification-content">{alarmDimensions}</div>
            </div>
        );
    }

    componentDidMount() {
        this.getNotificationDetailsRequest();
    }

    componentDidUpdate(nextProps) {
        const { params } = this.props;
        const { detail } = params || {};
        const nextParams = nextProps.params || {};
        const nextDetail = nextParams.detail || {};
        if (params && (detail.cycleId != nextDetail.cycleId || detail.alarmRuleId != nextDetail.alarmRuleId)) {
            this.getNotificationDetailsRequest();
        }
    }

    getNotificationDetailsRequest() {
        const { params, setError, onSet } = this.props;
        if (!params) {
            return null;
        }
        const { type, detail, state } = params || {};
        if (type === 'CycleAlarmDetectionReportCreated' && detail) {
            notificationApi
                .detailAlarmNotification(detail)
                .then(({ response, body }) => {
                    this.setState({
                        alarmReport: body.report,
                    });
                })
                .then(() => {
                    if (state !== 2) {
                        onSet && onSet();
                    }
                })
                .catch((err) => {
                    setError && setError(err);
                });
        }
    }

    parseAlarmReport(report) {
        if (!report) {
            return [];
        }
        const { lang } = this.props;
        const { cycle, model, alarmRule, abnormalMetrics } = report || {};
        let alarmCount = 0,
            alarmDimensions = [];
        if (abnormalMetrics && abnormalMetrics.length) {
            alarmCount = abnormalMetrics.length;
            abnormalMetrics.forEach((item) => {
                const alarmEvents = item.alarmEvents;
                const alarmList = [];
                alarmEvents &&
                    alarmEvents.forEach((alarm, index) => {
                        const key = item.dimensionId + '_' + index;
                        alarmList.push(
                            <div className="v-alarm-info" key={key}>
                                <span className="v-alarm-notification-tag" />
                                <div className="v-alarm-notification-item-detail">{alarm.description}</div>
                            </div>,
                        );
                    });
                alarmDimensions.push(
                    <div className="v-alarm-notification-item" key={item.dimensionId}>
                        <div className="v-item-title">
                            <Link to={`/parts/${model.id}/points/${item.dimensionId}/tendency`}>{item.dimensionCode}</Link> , {lang.deviation}：{item.deviation}
                        </div>
                        {alarmList}
                    </div>,
                );
            });
        }
        return { alarmDimensions, alarmCount };
    }
}

export default reduxUtility.connectComponent({
    component: AlarmNotificationDetails,
    stateProps: ['lang', 'appState'],
    actionProps: ['setError'],
});
