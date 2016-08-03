/**
 * Created by idas on 2016/8/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu} from 'antd';

import * as api from '../apis/fixtureChartApi';
import CanvasGlineChart from '../components/CanvasGlineChart';
import FixtureSummariesTable from '../components/FixtureSummariesTable';

class StationFixturesReportPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportList: null,
            reportData: null,
            fixtureSummaries: null
        };
    }

    render(){
        const {lang} = this.props;
        const {reportList,reportData,fixtureSummaries} = this.state;
        const {stationReportId} = this.props.params;
        const loopMenu = data => data.map((item) => {
            return <Menu.Item key={item.id}>{item.name}</Menu.Item>;
        });
        let lineOptions = [],tableOptions = [],imgHtml = '';
        let leftNavHtml = <div className="v-no-data-prompt">{lang.noData}</div>;
        if(reportList && reportList.length != 0){
            leftNavHtml = <Menu selectedKeys={[stationReportId + '']} onClick={this.handleSelectReportId.bind(this)}>
                {loopMenu(reportList)}
            </Menu>
        }
        let chartHtml = <div className="v-no-data-prompt">{lang.noData}</div>;
        if(reportData && fixtureSummaries){
            let components = reportData.detail.components;
            if(components){
                components.forEach(component => {
                    if(component.componentType == 'FixtureStatusInfo'){
                        let tableStyle = {
                            position: 'absolute',
                            top: component.top,
                            left: component.left,
                            width: component.width,
                            height: component.height
                        };
                        let fixtureSummary = this.getFixtureSummary(component.componentConfig.deviceId,fixtureSummaries);
                        let tableHtml = <FixtureSummariesTable key={component.id} style={tableStyle} fixtureSummary={fixtureSummary}
                                        onClick={this.handleViewFixtureMessage.bind(this)}></FixtureSummariesTable>;
                        tableOptions.push(tableHtml);
                    }else if(component.componentType == 'PartPicture'){
                        let imgUrl = "data:image/jpg;base64," + component.componentConfig.imageData;
                        let imgStyle = {
                            position: 'absolute',
                            left: component.left,
                            top: component.top,
                            width: component.width,
                            height: component.height
                        };
                        imgHtml = <img key={component.id} src={imgUrl} alt="" style={imgStyle}/>;
                    }else if(component.componentType == 'Line'){
                        let lineStyle = {
                            position: 'absolute',
                            top: component.top,
                            left: component.left,
                            width: component.width,
                            height: component.height
                        };
                        let lineHtml = <CanvasGlineChart key={component.id} style={lineStyle} data={component.componentConfig}></CanvasGlineChart>;
                        lineOptions.push(lineHtml);
                    }
                });
                chartHtml = <div>
                    {tableOptions}
                    {imgHtml}
                    {lineOptions}
                </div>;
            }
        }
        return(
            <div>
                <div className='v-fixture-chart-left-nav'>
                    {leftNavHtml}
                </div>
                <div className='v-fixture-chart-content'>
                    {chartHtml}
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {stationReportId,shopId,stationId} = this.props.params;
        if(stationId && !isNaN(parseInt(stationId))){
            this.getFixtureReportList(stationId);
        }
        if(stationReportId && !isNaN(parseInt(stationReportId))){
            let url = `/shops/${shopId}/stations/${stationId}/stationFixturesReport/${stationReportId}`;
            this.context.router.push(url);
            this.getFixtureReportData(stationReportId);
        }
    }

    componentWillReceiveProps(nextProps){
        const {stationId} = nextProps.params;
        if(stationId != this.props.params.stationId){
            this.getFixtureReportList(stationId);
        }
    }

    handleViewFixtureMessage(fixtureId){
        if(fixtureId){
            const {shopId,stationId} = this.props.params;
            let url = `/shops/${shopId}/stations/${stationId}/fixtures/${fixtureId}/calibrations`;
            this.context.router.push(url);
        }
    }

    getFixtureSummary(fixtureId,fixtureSummaries){
        let fixtureSummary = null;
        if(fixtureSummaries){
            fixtureSummaries.forEach(item => {
                if(fixtureId == item.id){
                    fixtureSummary = item;
                }
            });
        }
        return fixtureSummary;
    }

    getFixtrueIds(components){
        let fixtrueIds = [];
        if(components){
            components.forEach(component => {
                if(component.componentType == 'FixtureStatusInfo'){
                    if(component.componentConfig.deviceId || component.componentConfig.deviceId == 0){
                        fixtrueIds.push(component.componentConfig.deviceId);
                    }
                }
            });
        }
        return fixtrueIds;
    }

    handleSelectReportId(e){
        this.handleReportIdChange(e.key);
    }

    handleReportIdChange(reportId){
        const {stationReportId,shopId,stationId} = this.props.params;
        if(stationReportId != reportId){
            let url = `/shops/${shopId}/stations/${stationId}/stationFixturesReport/${reportId}`;
            this.context.router.push(url);
            this.getFixtureReportData(reportId);
        }
    }

    getFixtureReportList(stationId){
        let options = {
            targetType: 'station',
            targetId: stationId,
            category: 'StationFixturesReport'
        };
        let reportList = null;
        api.getFixtureReport(options).then(({request,body}) => {
            reportList = body.reports;
            this.setState({
                reportList: body.reports
            });
        }).then(() => {
            if(reportList && reportList.length){
                let id = reportList[0].id;
                this.handleReportIdChange(id);
            }else{
                this.setState({
                    reportData: null
                });
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }
    
    getFixtureReportData(id){
        let fixtureIds = null;
        api.getReport(id).then(({request,body}) => {
            let reportData = body.report;
            if(reportData.detail){
                fixtureIds = this.getFixtrueIds(reportData.detail.components);
            }
            this.setState({
                reportData: body.report
            });
        }).then(() => {
            if(fixtureIds){
                this.getFixtureSummaries(fixtureIds);
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getFixtureSummaries(fixtureIds){
        let options = {
            fixtureIds: fixtureIds
        };
        api.getFixtureSummaries(options).then(({request,body}) => {
            this.setState({
                fixtureSummaries: body.fixtureSummaries
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }
}

StationFixturesReportPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: StationFixturesReportPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});