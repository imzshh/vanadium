/**
 * Created by Administrator on 2016/6/12 0012.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import AlarmEventTable from '../components/AlarmEventTable';
import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import LoadingControl from 'LoadingControl';
import SamplesSettingCard from '../components/SamplesSettingCard';
import { Button, Card, message } from 'antd';

import * as alarmEventsApi from '../apis/alarmEventsApi';

class AlarmEventsPage extends Component {
    constructor(props) {
        super(props);
        let sampleCacheParams = webtop.getLocalStorageItem('alarmEventsSampleSetting');
        const { timeFrom, timeTo, codes, limit } = (sampleCacheParams && webtop.jsonParse(sampleCacheParams)) || {};
        this.state = {
            sampleVisible: false,
            dimensionIds: [],
            sampleParams: {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes || '',
                limit: limit || 50,
            },
            pagedAlarmEvents: {},
            isLoading: false,
        };
    }

    render() {
        const { lang } = this.props;
        const { partId, regionId } = this.props.params;
        const { sampleParams, pagedAlarmEvents, dimensionIds, isLoading } = this.state;

        const treeStyle = {
            minHeight: 'calc(100vh - 460px)',
            maxHeight: 'calc(100vh - 400px)',
            overflow: 'auto',
        };

        return (
            <div className="v-normal-container">
                <div className="v-part-form-container">
                    <SamplesSettingCard data={sampleParams} onChange={this.getSamplesSettingFormData.bind(this)} />
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree
                            style={treeStyle}
                            multiple={true}
                            regionId={regionId}
                            current={dimensionIds}
                            partId={partId}
                            onPointIdChange={this.getDimensionIds.bind(this)}
                        />
                    </Card>
                    <div className="v-query-btn">
                        <Button type="primary" loading={isLoading} disabled={isLoading} onClick={this.handleSubmitClick.bind(this)}>
                            {lang.query}
                        </Button>
                    </div>
                </div>
                <div className="v-part-chart-container">
                    {isLoading ? (
                        <LoadingControl isLoading={isLoading} />
                    ) : (
                        <AlarmEventTable tableData={pagedAlarmEvents} onSelect={this.handleSelectPage.bind(this)} />
                    )}
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.getAlarmEventsRequest(1);
    }

    componentDidUpdate(nextProps, nextState) {
        const isUpdate = nextProps.params.partId != this.props.params.partId || nextProps.params.regionId != this.props.params.regionId;
        if (isUpdate) {
            this.setState(
                {
                    pagedAlarmEvents: {},
                    dimensionIds: [],
                },
                () => {
                    this.getAlarmEventsRequest(1);
                },
            );
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSelectPage(e) {
        this.getAlarmEventsRequest(e.current);
    }

    getSamplesSettingFormData(values) {
        this.setState({
            sampleParams: values,
        });
        webtop.setLocalStorageItem('alarmEventsSampleSetting', JSON.stringify(values));
    }

    getDimensionIds(values) {
        this.setState({
            dimensionIds: values,
        });
    }

    handleSubmitClick() {
        this.getAlarmEventsRequest(1);
    }

    getAlarmEventsRequest(pageNum) {
        let { dimensionIds, isLoading } = this.state;
        if (isLoading) {
            return;
        }
        const { lang } = this.props;
        let modelId = this.props.params.partId;
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        const { timeFrom, timeTo, limit, codes } = this.state.sampleParams || {};
        let option = {
            modelId: modelId,
            dimensionIds: dimensionIds,
            timeFrom: timeFrom,
            timeTo: timeTo,
            limit: limit,
            codes: codes,
            pageNum: pageNum,
            pageSize: 10,
        };
        this.setState(
            {
                isLoading: true,
            },
            () => {
                alarmEventsApi
                    .listAlarmEvents(option)
                    .then(({ reponse, body }) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                pagedAlarmEvents: body.alarmEvents,
                                isLoading: false,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoading: false,
                            });
                            this.props.setError(err);
                        }
                    });
            },
        );
    }
}

export default reduxUtility.connectComponent({
    component: AlarmEventsPage,
    stateProps: ['lang', 'parts'],
    actionProps: ['setError'],
});
