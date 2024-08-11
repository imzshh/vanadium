/**
 * Created by Administrator on 2016-6-29.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Card, Select } from 'antd';
const Option = Select.Option;

import SamplesSettingModal from '../components/SamplesSettingModal';

class RegionSelectCard extends Component {
    constructor(props) {
        super(props);
        this.state = {
            modalVisible: false,
        };
    }

    render() {
        const { lang, selectedRegionId } = this.props;
        let regions = this.props.regions || [];
        if (regions.toJS) {
            regions = regions.toJS();
        }
        return (
            <Card title="区域">
                <Select style={{ width: '100%' }} onChange={this.props.onChange} value={selectedRegionId || ''}>
                    <Option key="" value="">
                        不限
                    </Option>
                    {regions.map((region) => {
                        return (
                            <Option key={region.id} value={region.id}>
                                {region.name}
                            </Option>
                        );
                    })}
                </Select>
            </Card>
        );
    }

    getFormData(values) {
        if (this.props.onChange) {
            this.props.onChange(values);
        }
    }
}

export default reduxUtility.connectComponent({
    component: RegionSelectCard,
    stateProps: ['lang'],
    actionProps: [],
});
