/**
 * Created by benyue.liu on 2017/4/21.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon,InputNumber,Select} from 'antd';
const Option = Select.Option;
import uuid from 'node-uuid';

class ReportHeaderToolControl extends Component {

    render(){
        const {lang,report,page} = this.props;
        let pageCount = report ? report.length : 1;
        return (
            <ul className="v-report-content-header">
                <li>
                    <Select defaultValue="1" style={{width: 200}} onChange={this.handleSelectReport.bind(this)}>
                        <Option value="1">报表模板1</Option>
                        <Option value="2">报表模板2</Option>
                        <Option value="3">报表模板3</Option>
                        <Option value="4">报表模板4</Option>
                    </Select>
                </li>
                {/*<li onClick={this.handlePrintReport.bind(this)}>*/}
                    {/*<Icon type="printer"/>*/}
                {/*</li>*/}
                <li onClick={this.handleUpReportPage.bind(this)}>
                    <Icon type="arrow-up"/>
                </li>
                <li onClick={this.handleDownReportPage.bind(this)}>
                    <Icon type="arrow-down"/>
                </li>
                <li>
                    <InputNumber min={1} max={pageCount}
                                 onChange={this.handleJumpToPage.bind(this)}/>{`/${pageCount}`}
                </li>
                <li onClick={this.handleAddReportPage.bind(this)}>
                    <Icon type="plus"/>
                </li>
                <li onClick={this.handleSaveReport.bind(this)}>
                    <Icon type="save"/>
                </li>
                <li onClick={this.handleDeleteReportPage.bind(this)}>
                    <Icon type="delete"/>
                </li>
            </ul>
        )
    }

    handleSelectReport(reportId){
        const {onSwitchReport} = this.props;
        onSwitchReport && onSwitchReport(reportId);
    }

    handleSaveReport(){
        const {report,page} = this.props;
        if(page && page.length){
            const reportList = report ? [].concat(report) : [];
            reportList.push(page);
        }
    }

    handlePrintReport(){
        const {onPrint} = this.props;
        onPrint && onPrint();
    }

    handleUpReportPage(){
        const {onPageUp} = this.props;
        onPageUp && onPageUp();
    }

    handleDownReportPage(){
        const {onPageDown} = this.props;
        onPageDown && onPageDown();
    }

    handleJumpToPage(value){
        console.log('value',value);
    }

    handleAddReportPage(){

    }

    handleDeleteReportPage(){

    }
}

export default reduxUtility.connectComponent({
    component: ReportHeaderToolControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});