/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import CiiChart from '../components/CiiChart';
import * as ciiApi from  '../apis/ciiApi';
import ExportAction from '../actions/exportActions';
import * as typeUtility from '../utilities/typeUtility';
import ParetoChart from '../components/ParetoChart';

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
    Checkbox,
    Select,
    message,
    Modal,
} from 'antd';
const RadioGroup = Radio.Group;

class CIIReportPage extends Component {

    constructor() {
        super();
        this.state = {
            measuredAtFrom: null,
            measuredAtTo: null,
            period: 1,
            ciiData: null,
            paretoData: null,
            targetLineValue: 3,
            targetLineVisible: false,
        };
    }

    render() {
        const {lang, location} = this.props;
        return <div>
            <Row>
                <Col span="24">
                    <CiiChart ciiData={this.state.ciiData} lang={lang}
                              targetLineValue={location.query.targetLineValue}></CiiChart>
                </Col>
            </Row>
        </div>
    }

    handleExportPdf() {
        let options = this._handleQuery();
        ExportAction('ciiReport', options);
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const {location}=this.props;
        let options = {period: location.query.period, partId: location.query.partId};
        if (location.query.measuredAtFrom) {
            options.measuredAtFrom = location.query.measuredAtFrom;
        }

        if (location.query.measuredAtTo) {
            options.measuredAtTo = location.query.measuredAtTo;
        }
        ciiApi.getCiiReport(options).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    ciiData: body.ciiStatistics
                });
            }
        });
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }
}

export default reduxUtility.connectComponent({
    component: CIIReportPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'groups',
        'lang',
        'models',
        'dimensions',
        'regions',
        'userSettings',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'getModelDetailRequest',
    ]
});
