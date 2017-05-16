/**
 * Created by benyue.liu on 2017/4/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Tabs} from 'antd';
import FormSetControl from './FormSetControl';
const TabPane = Tabs.TabPane;

class ReportParamsSetBox extends Component {

    render(){
        const {lang,reportFormItems,queryFormItems,pageFormItems,componentFormItems,state,selectKey} = this.props;
        return (
            <div className="v-report-set-content">
                <Tabs activeKey={selectKey || 'report'} onChange={this.handleSwitchSettingTab.bind(this)}>
                    <TabPane key="report" tab={lang.reportNav}>
                        <FormSetControl state={state} formItems={reportFormItems} queryFormItems={queryFormItems}
                                        level="report" key="report"
                                        onChange={this.handleReportFormChange.bind(this)}/>
                    </TabPane>
                    <TabPane key="page" tab={lang.page}>
                        <FormSetControl state={state} formItems={pageFormItems} reportFormItems={reportFormItems}
                                        queryFormItems={queryFormItems} level="page"  key="page"
                                        onChange={this.handlePageFormChange.bind(this)}/>
                    </TabPane>
                    <TabPane key="component" tab={lang.component}>
                        <FormSetControl state={state} formItems={componentFormItems} reportFormItems={reportFormItems}
                                        level="component"  key="component" isGroup={true}
                                        pageFormItems={pageFormItems} queryFormItems={queryFormItems}
                                        onChange={this.handleComponentFormChange.bind(this)}/>
                    </TabPane>
                </Tabs>
            </div>
        )
    }

    handlePageFormChange(formItems,urlParams){
        const {onPageChange} = this.props;
        onPageChange && onPageChange(formItems,urlParams);
    }

    handleReportFormChange(formItems,urlParams){
        const {onReportChange} = this.props;
        onReportChange && onReportChange(formItems,urlParams);
    }

    handleComponentFormChange(formItems,urlParams){
        const {onComponentChange} = this.props;
        onComponentChange && onComponentChange(formItems,urlParams);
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