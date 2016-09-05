/**
 * Created by benyue.liu on 2016/9/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Button,Form,Input,message} from 'antd';

class SettingFixtureNameModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            fixtureCode: ''
        };
        this.stationCode = null;
    }

    render(){
        const {lang,visible,fixtures} = this.props;
        const {fixtureCode} = this.state;
        this.loopShops(fixtures);
        const formItemLayout = {
            labelCol: { span: 6 },
            wrapperCol: { span: 10 ,offset: 1 },
        };

        return (
            <Modal title={lang.addStation} visible={visible} onOk={this.handleSettingFixtureNameOk.bind(this)} onCancel={this.handleSettingCancel.bind(this)}>
                <div className="v-modal-body-padding">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={`${lang.fixture}:`}>
                            <p className="ant-form-text">{this.stationCode}</p>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={`${lang.benchmarkCode}:`}>
                            <Input value={fixtureCode} onChange={this.handleFixtureCodeChange.bind(this)}/>
                        </Form.Item>
                    </Form>
                </div>
            </Modal>
        )
    }

    componentDidMount(){
        const {fixtures, listFixturesRequest} = this.props;
        if (!fixtures || !fixtures.count()) {
            listFixturesRequest();
        }
    }

    handleFixtureCodeChange(e){
        this.setState({
            fixtureCode: e.target.value
        });
    }

    handleSettingFixtureNameOk(){
        const {fixtures,onChange,onShowModal} = this.props;
        const {fixtureCode} = this.state;
        this.loopShops(fixtures);
        if(onChange){
            let obj = {
                stationCode: this.stationCode,
                fixtureCode: fixtureCode
            };
            onChange(obj);
        }
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleSettingCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }

    loopShops(fixtures){
        const {stationId} = this.props;
        if (!fixtures || !fixtures.count()) {
            return null;
        }
        fixtures.map(fixture => {
            const subGroups = fixture.get('subGroups');
            let type = fixture.get('type');
            if(type == 'productStation' && fixture.get('id') == stationId){
                this.stationCode = fixture.get('code');
            }
            this.loopShops(subGroups);
        });
    }
}

export default reduxUtility.connectComponent({
    component: SettingFixtureNameModal,
    stateProps: [
        'lang',
        'fixtures'
    ],
    actionProps: [
        'setError',
        'listFixturesRequest'
    ]
});