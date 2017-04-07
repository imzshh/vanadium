/**
 * Created by benyue.liu on 2017/4/6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import MakeReportToolBox from '../components/MakeReportToolBox';
import EChartsBox from '../components/EChartsBox';
import {Button,message,Select,Input,Modal,Table} from 'antd';
import uuid from 'node-uuid'

class MakeReportPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            currentReport: []
        };
    }

    render(){
        const {lang} = this.props;
        const {currentReport} = this.state;
        const reportItems = [];
        currentReport && currentReport.forEach(item => {
            if(item.type == 'bar'){
                const {options,header,footer} = item.details || {};
                reportItems.push(<EChartsBox style={item.style} header={header} footer={footer} options={options} key={item.id}/>);
            }
        });
        return (
            <div className="v-app-wrap">
                <div className="v-main-container">
                    <div className="v-make-report-page">
                        <MakeReportToolBox onSet={this.handleSetReport.bind(this)}/>
                        {reportItems}
                    </div>
                </div>
            </div>
        )
    }

    handleSetReport(data){
        const {currentReport} = this.state;
        let reportComponents = [];
        if(currentReport){
            reportComponents = [].concat(currentReport);
        }
        const {type} = data || {};
        if(type == 'bar'){
            reportComponents.push({
                type: type,
                id: uuid.v1(),
                details: {
                    options: {
                        animation: false,
                        tooltip: {
                            trigger: 'axis'
                        },
                        grid: {
                            left: 50,
                            right: 0,
                            top: 5,
                            bottom: 5
                        },
                        xAxis: {
                            type: 'category',
                            show: false,
                            data: [1,2,3,4,5]
                        },
                        yAxis: {
                            type: 'value'
                        },
                        series: [{
                            name: '销量',
                            type: 'bar',
                            label: {
                                normal: {
                                    show: true,
                                    position: 'inside'
                                }
                            },
                            data: [20,9,18,31,12]
                        }]
                    },
                    header: {

                    },
                    footer: {

                    }
                },
                style: {
                    // position: 'absolute',
                    // top: 100,
                    // left: 50,
                    width: '100%',
                    height: 200,
                    border: '1px solid #ededed'
                }
            });
        }
        this.setState({
            currentReport: reportComponents
        });
    }
}

export default reduxUtility.connectComponent({
    component: MakeReportPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});