/**
 * Created by benyue.liu on 2017/4/21.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Icon,InputNumber,Modal,Select} from 'antd';
const Option = Select.Option;
const confirm = Modal.confirm;
import uuid from 'node-uuid';

class ReportHeaderToolControl extends Component {

    render(){
        const {lang,report,pageId} = this.props;
        let pageCount = report ? report.length : 1;
        let pageNum = 1;
        if(report && pageId) {
            report.forEach((item,index) => {
                if(pageId == item.id){
                    pageNum = index + 1;
                }
            });
        }
        return (
            <ul className="v-report-content-header">
                <li onClick={this.handleUpReportPage.bind(this)}>
                    <Icon type="arrow-up"/>
                </li>
                <li onClick={this.handleDownReportPage.bind(this)}>
                    <Icon type="arrow-down"/>
                </li>
                <li>
                    <InputNumber min={1} max={pageCount} value={pageNum}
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

    handleSaveReport(){
        const {report,page,pageId} = this.props;
        if(report && pageId){
            const reportList = [].concat(report);
            reportList.forEach(item => {
                if(pageId == item.id){
                    item.page = page;
                }
            });
            webtopUtility.setLocalStorageItem('report_template',JSON.stringify(reportList));
            // this.handleChangeReport(reportList);
        }
    }

    handleUpReportPage(){
        const {report,page,pageId} = this.props;
        if(report && pageId){
            let upIndex = 0;
            const reportList = [].concat(report);
            reportList.forEach((item,index) => {
                if(pageId == item.id){
                    item.page = page;
                    upIndex = index - 1;
                }
            });
            upIndex >= 0 && this.handleChangeReport(reportList,report[upIndex]);
        }
    }

    handleDownReportPage(){
        const {report,page,pageId} = this.props;
        if(report && pageId){
            let nextIndex = 0;
            const reportList = [].concat(report);
            const reportLength = report.length;
            reportList.forEach((item,index) => {
                if(pageId == item.id){
                    item.page = page;
                    nextIndex = index + 1;
                }
            });
            reportLength >= nextIndex + 1 && this.handleChangeReport(reportList,report[nextIndex]);
        }
    }

    handleJumpToPage(value){
        const {report,page,pageId} = this.props;
        if(report && value && report[value-1]){
            const reportList = [].concat(report);
            reportList.forEach(item => {
                if(pageId == item.id){
                    item.page = page;
                }
            });
            this.handleChangeReport(reportList,report[value-1]);
        }
    }

    handleAddReportPage(){
        const {report,page,pageId} = this.props;
        let reportList = [];
        if(report){
            reportList = [].concat(report);
            reportList.forEach(item => {
                if(item.id == pageId){
                    item.page = page;
                }
            });
        }
        const newPage = {
            id: uuid.v1(),
            page: []
        };
        reportList.push(newPage);
        this.handleChangeReport(reportList,newPage);
    }

    handleDeleteReportPage(){
        const {lang,report,pageId} = this.props;
        confirm({
            title: lang.sureDeleteReportPage,
            onOk: () => {
                if(report && pageId){
                    const reportList = [].concat(report);
                    reportList.forEach((item,index) => {
                        if(item.id == pageId){
                            reportList.splice(index,1);
                        }
                    });
                    this.handleChangeReport(reportList,reportList[0]);
                }
            },
            onCancel() {},
        });
    }

    handleChangeReport(report,page){
        const {onChangeReport} = this.props;
        onChangeReport && onChangeReport(report,page);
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