/**
 * Created by benyue.liu on 2016/9/21.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Menu,Button,Radio,Checkbox,Input,message} from 'antd';
import * as pointApi from '../apis/pointChartApi';
import PointChartContentBox from '../components/PointChartContentBox';
import base64 from 'base-64';
window.dataLoadOverFlag = false;
class PointChartReportPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            components: [],
            settings: null,
            metricSet: null,
        };
    }

    render(){
        const {metricSet,settings,components} = this.state;
        const {userSettings} = this.props;
        const {options} = this.props.params;
        let data = {};
        if(options){
            data = JSON.parse(base64.decode(options));
        }
        return (
            <div>
                <PointChartContentBox components={components} statisticParams={data.statisticParams} chartType={data.chartType} settings={userSettings}
                                      metricSet={metricSet} isShowNullValue={data.isShowNullValue}/>
            </div>
        )
    }

    componentDidMount(){
        const {userSettings} = this.props;
        const {reportId} = this.props.params;
        this.getPointsChartDataRequest(reportId);
        if(!userSettings){
            this.props.listUserSettingRequest();
        }
    }


    getPointsChartDataRequest(reportId){
        let pointIds = [];
        pointApi.getReport(reportId).then(({request,body}) => {
            if(body.report.detail){
                let components = body.report.detail.components;
                pointIds = this.getPointIds(components);
                this.setState({
                    components: body.report.detail.components
                });
            }
        }).then(() => {
            let sampleSetData = {};
            const {options} = this.props.params;
            if(options){
                const data = JSON.parse(base64.decode(options));
                sampleSetData = data.sampleSetData;
            }
            this.getMetricSetDataRequest(sampleSetData,pointIds);
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getPointIds(components){
        let pointIds = [];
        if(components){
            components.forEach(component => {
                if(component.componentType == 'PointStatusInfo'){
                    if(component.componentConfig.pointId || component.componentConfig.pointId == 0){
                        pointIds.push(component.componentConfig.pointId);
                    }
                }
            });
        }
        return pointIds;
    }

    getMetricSetDataRequest(sample,pointIds){
        const {lang} = this.props;
        if(!pointIds || !pointIds.length){
            message.error(lang.noPointSelect);
            return;
        }
        let options = {
            timeFrom: sample.timeFrom,
            timeTo: sample.timeTo,
            codes: sample.codes,
            limit: sample.limit,
            dimensionIds: pointIds,
            includeDimensionStatistic: true
        };
        pointApi.getMetricSet(options).then(({request,body}) => {
            this.setState({
                metricSet: body.metricSet
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: PointChartReportPage,
    stateProps: [
        'lang',
        'userSettings'
    ],
    actionProps: [
        'setError',
        'listUserSettingRequest'
    ]
});