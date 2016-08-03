/**
 * Created by idas on 2016/8/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu} from 'antd';

import * as api from '../apis/fixtureChartApi';

class StationFixturesReportPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportList: null,
            reportData: null
        };
    }

    render(){
        const {lang} = this.props;
        const {reportList,reportData} = this.state;
        const {stationReportId} = this.props.params;
        const loopMenu = data => data.map((item) => {
            return <Menu.Item key={item.id}>{item.name}</Menu.Item>;
        });
        let leftNavHtml = <div className="v-no-data-prompt">{lang.noData}</div>;
        if(reportList && reportList.length != 0){
            leftNavHtml = <Menu selectedKeys={[stationReportId + '']} onClick={this.handleSelectReportId.bind(this)}>
                {loopMenu(reportList)}
            </Menu>
        }
        let chartHtml = <div className="v-no-data-prompt">{lang.noData}</div>;
        if(reportData){
            let components = reportData.detail.components;
            if(components){
                components.forEach(component => {
                    if(component.componentType == 'FixtureStatusInfo'){
                        let divStyle = {
                            position: 'absolute',
                            top: component.top,
                            left: component.left,
                            width: component.width,
                            height: component.height,
                            border:'1px solid red'
                        };
                        chartHtml = <div style={divStyle}></div>;
                    }
                })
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
        api.getReport(id).then(({request,body}) => {
            this.setState({
                reportData: body.report
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getFixtureSummaries(){
        let options = {
            fixtureIds: [1]
        };
        api.getFixtureSummaries(options).then(({request,body}) => {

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