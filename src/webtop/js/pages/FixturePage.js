/**
 * Created by Administrator on 2016-7-25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Card,Tree,Icon} from 'antd';

import FixtureNav from '../components/FixtureNav';

class FixturePage extends Component {

    render(){
        const {params,routes} = this.props;
        return (
            <div className='v-fixture-page'>
                <FixtureNav urlParams={params} context={this.context} routes={routes}/>
                {this.props.children}
            </div>
        )
    }

    componentDidMount(){

    }
}


FixturePage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: FixturePage,
    stateProps: [
        'lang'
    ],
    actionProps: []
});