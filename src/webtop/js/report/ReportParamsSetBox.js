/**
 * Created by benyue.liu on 2017/4/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {getFormConfig} from './reportFormConfigIndex';
import {getDataSourceConfig} from './dataSourceConfig/configIndex';
import {Tabs} from 'antd';
import FormSetControl from './FormSetControl';
const TabPane = Tabs.TabPane;

class ReportParamsSetBox extends Component {

    render(){
        const {lang,reportFormItems,pageFormItems,component,state,selectKey,dataSource,dataSourceConfig} = this.props;
        const componentFormItems = [],dataSourceFormItems = [];
        let attributeList = [],formConfig = [];
        if(selectKey == 'component'){
            const {attributes,type} = component || {};
            attributeList = attributes;
            formConfig = getFormConfig(lang,type);
        }else if(selectKey == 'dataSource'){
            const {attributes,type} = dataSourceConfig || {};
            attributeList = attributes;
            formConfig = getDataSourceConfig(lang,type);
        }
        const attributeObj = {};
        attributeList && attributeList.forEach(attribute => {
            attributeObj[attribute.name] = attribute;
        });
        formConfig && formConfig.forEach(item => {
            const attribute = attributeObj[item.name];
            const {value,valueSource,sourceFieldName} = attribute || {};
            item.valueSource = valueSource || 'specified';
            if(!valueSource || valueSource == 'specified'){
                item.value = value;
            }else{
                item.sourceFieldName = sourceFieldName;
            }
            if(selectKey == 'component'){
                componentFormItems.push(item);
            }else if(selectKey == 'dataSource'){
                dataSourceFormItems.push(item);
            }
        });
        return (
            <div className="v-report-set-content">
                <Tabs activeKey={selectKey || 'report'} onChange={this.handleSwitchSettingTab.bind(this)}>
                    <TabPane key="report" tab={lang.reportNav}>
                        <FormSetControl state={state} formItems={reportFormItems}
                                        level="report" key="report" onChange={this.handleReportFormChange.bind(this)}/>
                    </TabPane>
                    <TabPane key="page" tab={lang.page}>
                        <FormSetControl state={state} formItems={pageFormItems} reportFormItems={reportFormItems}
                                        level="page"  key="page" onChange={this.handlePageFormChange.bind(this)}/>
                    </TabPane>
                    <TabPane key="component" tab={lang.component}>
                        <FormSetControl state={state} formItems={componentFormItems} reportFormItems={reportFormItems} dataSource={dataSource}
                                        level="component"  key="component" isGroup={true} pageFormItems={pageFormItems}
                                        onChange={this.handleComponentFormChange.bind(this)}/>
                    </TabPane>
                    <TabPane key="dataSource" tab={lang.dataSource}>
                        <FormSetControl state={state} formItems={dataSourceFormItems} reportFormItems={reportFormItems} dataSource={dataSource}
                                        level="dataSource"  key="dataSource" pageFormItems={pageFormItems}
                                        onChange={this.handleDataSourceFormChange.bind(this)}/>
                    </TabPane>
                </Tabs>
            </div>
        )
    }

    handlePageFormChange(formItems){
        const {onPageChange} = this.props;
        onPageChange && onPageChange(formItems);
    }

    handleReportFormChange(formItems){
        const {onReportChange} = this.props;
        onReportChange && onReportChange(formItems);
    }

    handleComponentFormChange(formItems){
        const {onComponentChange} = this.props;
        onComponentChange && onComponentChange(formItems);
    }

    handleDataSourceFormChange(formItems){
        const {onDataSourceChange} = this.props;
        onDataSourceChange && onDataSourceChange(formItems);
    }

    handleSwitchSettingTab(key){
        const {onTabChange} = this.props;
        onTabChange && onTabChange(key);
    }
}

export default reduxUtility.connectComponent({
    component: ReportParamsSetBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});