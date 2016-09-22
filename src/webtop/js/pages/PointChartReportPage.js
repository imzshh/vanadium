/**
 * Created by benyue.liu on 2016/9/21.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Menu,Button,Radio,Checkbox,Input,message} from 'antd';
import * as pointApi from '../apis/pointChartApi';
import PointChartContentBox from '../components/PointChartContentBox';
window.dataLoadOverFlag = false;
class PointChartReportPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            chartType: 'bar',
            components: [],
            statisticParams: [],
            settings: null,
            metricSet: null,
            isShowNullValue: true,
            sampleSetData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            }
        };
    }

    render(){
        const {metricSet,settings,statisticParams,components,chartType,isShowNullValue} = this.state;
        const url = this.getUrl();
        return (
            <div>
                <PointChartContentBox components={components} url={url} statisticParams={statisticParams} chartType={chartType} settings={settings}
                                      metricSet={metricSet} isShowNullValue={isShowNullValue}/>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sampleSetting');
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                sampleSetData: data
            });
        }
        if(pageParams){
            pageParams = webtop.jsonParse(pageParams);
            let isShowNullValue = pageParams.isShowNullValue;
            if(isShowNullValue == undefined){
                isShowNullValue = true;
            }
            this.setState({
                chartType: pageParams.chartType || 'bar',
                statisticParams: pageParams.statisticParams || [],
                isShowNullValue: isShowNullValue
            });
        }
    }

    componentDidMount(){
        const {reportId} = this.props.params;
        this.getPointsChartDataRequest(reportId);
        this.getSettingsAppRequest();
    }

    getUrl(){
        const {shopId,partId,regionId} = this.props.params;
        let url = '';
        if(shopId){
            url = `/shops/${shopId}`;
        }
        if(partId){
            url = `/shops/${shopId}/parts/${partId}`;
        }
        if(regionId){
            url = `/shops/${shopId}/parts/${partId}/regions/${regionId}`;
        }
        return url;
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
            const {sampleSetData} = this.state;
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
            }, function () {
                window.dataLoadOverFlag = true;
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getSettingsAppRequest(){
        pointApi.listSettingsApp().then(({request,body}) => {
            this.setState({
                settings: body.settings
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: PointChartReportPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});