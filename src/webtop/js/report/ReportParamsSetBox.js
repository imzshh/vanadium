/**
 * Created by benyue.liu on 2017/4/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Tabs} from 'antd';
import AttributesSettingControl from './AttributesSettingControl';
const TabPane = Tabs.TabPane;

class ReportParamsSetBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedTabKey: "component"
        };
    }

    render(){
        const {lang,component,state,reportTpl,pageId,dataSource} = this.props;
        const {selectedTabKey} = this.state;
        const {id} = component || {};
        return (
            <div className="v-report-set-content">
                <Tabs activeKey={selectedTabKey} onChange={this.handleSwitchSettingTab.bind(this)}>
                    <TabPane key="component" tab={lang.component}>
                        <AttributesSettingControl  key="form" reportTpl={reportTpl} state={state} pageId={pageId} componentId={id}
                                                  type="components" dataSource={dataSource} onChange={this.handleSureAttributeFormSet.bind(this)}/>
                    </TabPane>
                    <TabPane key="dataSource" tab={lang.dataSource}>
                        <AttributesSettingControl  key="data" reportTpl={reportTpl} state={state} type="dataSource" dataSource={dataSource}
                                                  onChange={this.handleSureAttributeFormSet.bind(this)}/>
                    </TabPane>
                </Tabs>
            </div>
        )
    }

    handleSwitchSettingTab(key){
        this.setState({
            selectedTabKey: key
        });
    }

    handleSureAttributeFormSet(tpl){
        const {onChange} = this.props;
        onChange && onChange(tpl);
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