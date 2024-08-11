/**
 * Created by Administrator on 2016-6-29.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Button, Card, message } from 'antd';

import SamplesSettingModal from '../components/SamplesSettingModal';

class SamplesSettingCard extends Component {
    constructor(props) {
        super(props);
        this.state = {
            modalVisible: false,
        };
    }

    render() {
        const { lang, data } = this.props;
        return (
            <Card title={lang.sampleSet} extra={<a onClick={this.handleShowModalClick.bind(this)}>{lang.changeSamplesSetting}</a>}>
                <SamplesSettingModal
                    title={lang.changeSamplesSetting}
                    data={data}
                    visible={this.state.modalVisible}
                    showContent={true}
                    onQuery={this.getFormData.bind(this)}
                    onShowModal={this.handleHideModal.bind(this)}
                ></SamplesSettingModal>
            </Card>
        );
    }

    handleHideModal(visible) {
        this.setState({
            modalVisible: visible,
        });
    }

    handleShowModalClick() {
        this.setState({
            modalVisible: true,
        });
    }

    getFormData(values) {
        if (this.props.onChange) {
            this.props.onChange(values);
        }
    }
}

export default reduxUtility.connectComponent({
    component: SamplesSettingCard,
    stateProps: ['lang'],
    actionProps: [],
});
