/**
 * Created by jianglei on 2016/4/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {
    Row,
    Col,
    Collapse,
    Form,
    Input,
    DatePicker,
    Tree,
    Button,
    InputNumber,
    Radio,
    Table,
    Icon,
    Checkbox
} from 'antd';
const Panel = Collapse.Panel;
const FormItem = Form.Item;
const RadioGroup = Radio.Group;
class CpPpReportPage extends Component {
    render() {
        return (
            <div >
                <Row>
                    <Col span="6">
                        <Collapse defaultActiveKey={['1','2','3','4']}>
                            <Panel header='报表时间类型' key='1'>
                                <RadioGroup >
                                    <Radio key="daily" value='daily'>日报表</Radio>
                                    <Radio key="weekly" value='weekly'>周报表</Radio>
                                    <Radio key="monthly" value='monthly'>月报表</Radio>
                                    <Radio key="any" value='any'>任意时间</Radio>
                                </RadioGroup>
                            </Panel>
                            <Panel header='时间和显示方式' key='2'>

                            </Panel>
                            <Panel header='参数选择' key='3'>
                                <RadioGroup >
                                    <Radio key="cp" value='cp'>CP</Radio>
                                    <Radio key="cpk" value='cpk'>CPK</Radio>
                                    <Radio key="pp" value='pp'>PP</Radio>
                                    <Radio key="ppk" value='ppk'>PPK</Radio>
                                </RadioGroup>
                            </Panel>
                            <Panel header='方向选择' key='4'>
                                <Checkbox defaultChecked={true} />全部
                                <Checkbox defaultChecked={false} />X
                                <Checkbox defaultChecked={false} />Y
                                <Checkbox defaultChecked={false} />Z
                            </Panel>

                        </Collapse>
                    </Col>
                    <Col span="18">

                    </Col>
                </Row>
            </div>
        )
    }
}

CpPpReportPage.contextTypes = {
    history: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: CpPpReportPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'groups',
        'regionFeatures',
        'lang',
        'tendencyMetrics',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listGroupsRequest',
        'listRegionFeaturesRequest',
        'listTendencyMetricsReqeuest',
    ]
});