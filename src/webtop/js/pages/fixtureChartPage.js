/**
 * Created by idas on 2016/8/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu} from 'antd';

import * as api from '../apis/fixtureChartApi';

class FixtureChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportList: null,
            reportData: null,
            selectedKey: ''
        };
    }

    render(){
        const {lang} = this.props;
        const {reportList,selectedKey,reportData} = this.state;
        if(!reportList){
            return null;
        }
        const loopMenu = data => data.map((item) => {
            return <Menu.Item key={item.id}>{item.name}</Menu.Item>;
        });
        let chartHtml = '';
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
                    <Menu selectedKeys={[selectedKey]} onClick={this.handleSelectReportId.bind(this)}>
                        {loopMenu(reportList)}
                    </Menu>
                </div>
                <div className='v-fixture-chart-content'>
                    {chartHtml}
                </div>
            </div>
        )
    }

    componentWillMount(){
        this.getFixtureReportList(2);
    }

    handleSelectReportId(e){
        const {selectedKey} = this.state;
        if(selectedKey != e.key){
            this.setState({
                selectedKey: e.key
            });
            this.getFixtureReportData(e.key);
        }
    }

    getFixtureReportList(stationId){
        let options = {
            targetType: 'station',
            targetId: stationId,
            category: 'StationFixturesReport'
        };
        api.getFixtureReport(options).then(({request,body}) => {
            this.setState({
                reportList: body.reports
            });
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

export default reduxUtility.connectComponent({
    component: FixtureChartPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});