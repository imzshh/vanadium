/**
 * Created by benyue.liu on 2016/9/8.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Menu,Button,Radio,Checkbox,Input,message} from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

import * as metricSetApi from '../apis/metricSetApi';
import * as reportApi from '../apis/reportApi';
import SamplesSettingModal from '../components/SamplesSettingModal';
import StatisticParamsModal from '../components/StatisticParamsModal';
import TurnPageSetModal from '../components/TurnPageSetModal';
import RefreshSetModal from '../components/RefreshSetModal';
import PointChartContentBox from '../components/PointChartContentBox';
import base64 from 'base-64';
class ViewPointChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            pointChartList: [],
            sampleSetModalVisible: false,
            statisticParamsVisible: false,
            turnPageSetModalVisible: false,
            refreshSetModalVisible: false,
            components: [],
            statisticParams: [],
            pointIds: [],
            reportName: '',
            chartType: 'bar',
            autoTurnPage: false,
            turnPageTimeInterval: 15,
            autoRefresh: false,
            refreshTimeInterval: 15,
            metricSet: null,
            isShowNullValue: true,
            sampleSetData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            }
        };
        this.isMountedFlag = true;
    }

    render(){
        const {lang,userSettings} = this.props;
        const {components,chartType,sampleSetModalVisible,sampleSetData,metricSet,isShowNullValue,statisticParams,reportName,
            statisticParamsVisible,turnPageSetModalVisible,autoTurnPage,turnPageTimeInterval,refreshSetModalVisible,autoRefresh,refreshTimeInterval} = this.state;
        let url = this.getUrl();
        const radioOrCheckboxStyle = {
            display:'inline-block',
            marginLeft:'8px'
        };
        return (
            <div>
                <div className='v-pointchart-content-top-tool'>
                    <ul className="v-report-name-ul">
                        <li>{lang.name}</li>
                        <li><Input value={reportName} disabled={true}/></li>
                    </ul>
                    <div className='v-toolbar' style={{marginLeft: '240px'}}>
                        <Button onClick={this.handlePageUp.bind(this)}>{lang.previousPage}</Button>
                        <Button onClick={this.handlePageDown.bind(this)}>{lang.nextPage}</Button>
                        <Button onClick={this.handleShowTurnPageSetModal.bind(this)}>{lang.turnPageSet}</Button>
                        <Button onClick={this.handleShowRefreshSetModal.bind(this)}>{lang.refreshSet}</Button>
                        <Button onClick={this.handleShowSampleSetModal.bind(this)}>{lang.sampleSet}</Button>
                        <Button onClick={this.handleShowStatisticParamsModal.bind(this)}>{lang.statisticParams}</Button>
                        <Button onClick={this.handleExportPointChart.bind(this)}>{lang.export}</Button>
                        <RadioGroup value={chartType} style={radioOrCheckboxStyle}
                                    onChange={this.handleChartSwitchClick.bind(this)}>
                            <RadioButton key="line" value='line'>{lang.line}</RadioButton>
                            <RadioButton key="bar" value='bar'>{lang.bar}</RadioButton>
                        </RadioGroup>
                        <Checkbox style={radioOrCheckboxStyle} defaultChecked={isShowNullValue}
                                  onChange={this.handleShowNullValueChanged.bind(this)}>{lang.isShowNullValue}</Checkbox>
                        <SamplesSettingModal title={lang.changeSamplesSetting} data={sampleSetData} visible={sampleSetModalVisible} showContent={false}
                                             onQuery={this.getSampleSetFormData.bind(this)} onShowModal={this.handleHideSampleSetModal.bind(this)}/>
                        <StatisticParamsModal visible={statisticParamsVisible} onIsShowModal={this.handleShowOrHideStatisticParamsModal.bind(this)}
                                              data={statisticParams} onChange={this.handleGetTableSelectedValue.bind(this)}/>
                        <TurnPageSetModal visible={turnPageSetModalVisible} isAuto={autoTurnPage} second={turnPageTimeInterval}
                                          onIsShowModal={this.handleShowOrHideTurnPageSetModal.bind(this)} onChange={this.handleGetTurnPageSetChangeValue.bind(this)}/>
                        <RefreshSetModal visible={refreshSetModalVisible} isAuto={autoRefresh} second={refreshTimeInterval}
                                         onIsShowModal={this.handleShowOrHideRefreshSettModal.bind(this)} onChange={this.handleGetRefreshSetChangeValue.bind(this)}/>
                    </div>
                </div>
                <div className="v-pointchart-content-chart">
                    <PointChartContentBox components={components} url={url} statisticParams={statisticParams} chartType={chartType} settings={userSettings}
                                          metricSet={metricSet} isShowNullValue={isShowNullValue}/>
                </div>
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
                autoTurnPage: pageParams.autoTurnPage || false,
                turnPageTimeInterval: pageParams.turnPageTimeInterval || 15,
                isShowNullValue: isShowNullValue,
                statisticParams: pageParams.statisticParams || [],
                autoRefresh: pageParams.autoRefresh || false,
                refreshTimeInterval: pageParams.refreshTimeInterval || 15
            });
        }
        const {partId} = this.props.params;
        this.getPointsChartList(partId);
        this.getSettingsAppRequest();
    }

    componentDidMount(){
        const {autoTurnPage,turnPageTimeInterval,autoRefresh,refreshTimeInterval} = this.state;
        const {reportId} = this.props.params;
        if(reportId){
            this.getPointsChartDataRequest(reportId);
            if(autoTurnPage){
                this.turnPageByAuto(autoTurnPage,turnPageTimeInterval);
            }
        }
        if(autoRefresh){
            this.refreshPageByAuto(autoRefresh,refreshTimeInterval);
        }
    }

    componentDidUpdate(nextProps,nextState){
        const {reportId,partId} = this.props.params;
        const {autoTurnPage,turnPageTimeInterval} = this.state;
        if(reportId != nextProps.params.reportId){
            if(reportId){
                this.getPointsChartDataRequest(reportId);
                if(autoTurnPage){
                    this.turnPageByAuto(autoTurnPage,turnPageTimeInterval);
                }
            }
        }
        if(partId != nextProps.params.partId){
            this.getPointsChartList(partId);
            this.setState({
                components: [],
                pointIds: []
            });
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
        if(this.autoRefreshFlag){
            clearInterval(this.autoRefreshFlag);
        }
        if(this.autoTurnPageFlag){
            clearInterval(this.autoTurnPageFlag);
        }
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

    handleExportPointChart(){
        const {reportId,shopId,partId,regionId} = this.props.params;
        const {sampleSetData,chartType,statisticParams,isShowNullValue} = this.state;
        const options = {
            shopId: shopId,
            partId: partId,
            regionId: regionId,
            sampleSetData: sampleSetData,
            chartType: chartType,
            statisticParams: statisticParams,
            isShowNullValue: isShowNullValue
        };

        if(reportId){
            const http = location.protocol;
            const host = location.host;
            let url = `/app/#/exportReports/pointChartReport/${reportId}/options/${base64.encode(JSON.stringify(options))}`;
            if(host){
                url = `${host}` + url;
                if(http){
                    url = `${http}//` + url;
                }
            }
            let path = `/export/pdf?url=${encodeURIComponent(url)}`;
            if(host){
                path = `${host}` + path;
                if(http){
                    path = `${http}//` + path;
                }
            }
            location.href = path;
        }
    }

    handlePageUp(){
        this.handleAutoTurnPage('up');
    }

    handlePageDown(){
        this.handleAutoTurnPage('down');
    }

    handleAutoTurnPage(turnPage){
        const {pointChartList} = this.state;
        const {reportId} = this.props.params;
        let pageNum = 0;
        if(pointChartList){
            let listLength = pointChartList.length;
            pointChartList.forEach((list,index) => {
                if(list.id == reportId){
                    pageNum = index;
                }
            });
            let key = pointChartList[0].id;
            if(pageNum < listLength - 1){
                if(turnPage == 'up'){
                    if(pageNum <= 0){
                        key = pointChartList[listLength - 1].id;
                    }else{
                        key = pointChartList[pageNum - 1].id;
                    }
                }else if(turnPage == 'down'){
                    key = pointChartList[pageNum + 1].id;
                }
            }
            let url = this.getUrl() + `/pointChart/${key}`;
            this.context.router.push(url);
        }
    }

    handleShowTurnPageSetModal(){
        this.setState({
            turnPageSetModalVisible: true
        });
    }

    handleShowOrHideTurnPageSetModal(visible){
        this.setState({
            turnPageSetModalVisible: visible
        });
    }

    handleGetTurnPageSetChangeValue(values){
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if(pageParams){
            pageParams = webtop.jsonParse(pageParams);
            pageParams.autoTurnPage = values.isAuto;
            pageParams.turnPageTimeInterval = values.second;
        }else{
            pageParams = {
                autoTurnPage: values.isAuto,
                turnPageTimeInterval: values.second
            };
        }
        webtop.setLocalStorageItem('pointChartPage',JSON.stringify(pageParams));
        if(!values.isAuto && this.autoTurnPageFlag){
            clearInterval(this.autoTurnPageFlag);
        }
        this.turnPageByAuto(values.isAuto,values.second);
    }

    turnPageByAuto(isAuto,second){
        if(isAuto && !this.autoTurnPageFlag){
            let autoTurnPageTime = parseInt(second,10) * 1000;
            this.autoTurnPageFlag = setInterval(() => this.handleAutoTurnPage('down'),autoTurnPageTime);
        }
    }

    handleShowRefreshSetModal(){
        this.setState({
            refreshSetModalVisible: true
        });
    }

    handleShowOrHideRefreshSettModal(visible){
        this.setState({
            refreshSetModalVisible: visible
        });
    }

    handleGetRefreshSetChangeValue(values){
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if(pageParams){
            pageParams = webtop.jsonParse(pageParams);
            pageParams.autoRefresh = values.isAuto;
            pageParams.refreshTimeInterval = values.second;
        }else{
            pageParams = {
                autoRefresh: values.isAuto,
                refreshTimeInterval: values.second
            };
        }
        webtop.setLocalStorageItem('pointChartPage',JSON.stringify(pageParams));
        if(!values.isAuto && this.autoRefreshFlag){
            clearInterval(this.autoRefreshFlag);
        }
        this.refreshPageByAuto(values.isAuto,values.second);
    }

    refreshPageByAuto(isAuto,second){
        const {reportId} = this.props.params;
        if(isAuto && !this.autoRefreshFlag){
            let autoRefreshTime = parseInt(second, 10) * 1000;
            this.autoRefreshFlag = setInterval(()=> this.getPointsChartDataRequest(reportId),autoRefreshTime);
        }
    }

    handleShowStatisticParamsModal(){
        this.setState({
            statisticParamsVisible: true
        });
    }

    handleShowOrHideStatisticParamsModal(visible){
        this.setState({
            statisticParamsVisible: visible
        });
    }

    handleGetTableSelectedValue(keys){
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if(pageParams){
            pageParams = webtop.jsonParse(pageParams);
            pageParams.statisticParams = keys;
        }else{
            pageParams = {
                statisticParams: keys
            };
        }
        webtop.setLocalStorageItem('pointChartPage',JSON.stringify(pageParams));
        this.setState({
            statisticParams: keys
        });
    }

    handleShowNullValueChanged(e) {
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if(pageParams){
            pageParams = webtop.jsonParse(pageParams);
            pageParams.isShowNullValue = e.target.checked;
        }else{
            pageParams = {
                isShowNullValue: e.target.checked
            };
        }
        webtop.setLocalStorageItem('pointChartPage',JSON.stringify(pageParams));
        this.setState({
            isShowNullValue: e.target.checked
        });
    }

    handleShowSampleSetModal(){
        this.setState({
            sampleSetModalVisible: true
        });
    }

    handleHideSampleSetModal(visible){
        this.setState({
            sampleSetModalVisible: visible
        });
    }

    getSampleSetFormData(values){
        const {pointIds} = this.state;
        this.setState({
            sampleSetData: values
        });
        this.getMetricSetDataRequest(values,pointIds);
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    handleChartSwitchClick(e){
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if(pageParams){
            pageParams = webtop.jsonParse(pageParams);
            pageParams.chartType = e.target.value;
        }else{
            pageParams = {
                chartType: e.target.value
            };
        }
        webtop.setLocalStorageItem('pointChartPage',JSON.stringify(pageParams));
        this.setState({
            chartType: e.target.value
        });
    }

    getPointsChartList(partId){
        if(!partId){
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
            return;
        }
        let options = {
            targetType: 'part',
            targetId: partId,
            category: 'ProductStatusReport'
        };
        this.getPointsChartListRequest(options);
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

    getPointsChartListRequest(options){
        reportApi.listReports(options).then(({request,body}) => {
            const {reportId} = this.props.params;
            if(!reportId){
                if((body.reports)[0]){
                    let url = this.getUrl() + `/pointChart/${(body.reports)[0].id}`;
                    this.context.router.push(url);
                }
            }
            if(this.isMountedFlag){
                this.setState({
                    pointChartList: body.reports
                });
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getPointsChartDataRequest(reportId){
        let pointIds = [];
        reportApi.getReportById(reportId).then(({request,body}) => {
            if(body.report.detail){
                let components = body.report.detail.components;
                pointIds = this.getPointIds(components);
                if(this.isMountedFlag){
                    this.setState({
                        components: body.report.detail.components,
                        pointIds: pointIds,
                        reportName: body.report.name
                    });
                }
            }
        }).then(() => {
            const {sampleSetData} = this.state;
            this.getMetricSetDataRequest(sampleSetData,pointIds);
        }).catch(err => {
            this.props.setError(err);
        });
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
        metricSetApi.getMetricSet(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    metricSet: body.metricSet
                });
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getSettingsAppRequest(){
        const {userSettings} = this.props;
        if(!userSettings){
            this.props.listUserSettingRequest();
        }
    }
}

ViewPointChartPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ViewPointChartPage,
    stateProps: [
        'lang',
        'userSettings'
    ],
    actionProps: [
        'setError',
        'listUserSettingRequest'
    ]
});