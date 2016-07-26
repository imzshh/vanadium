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
        const {lang,params,routes} = this.props;
        console.log('routes',routes);
        return (
            <div className=''>
                <FixtureNav urlParams={params} context={this.context} routes={routes} onLineIdChange={this.handleLineIdChange.bind(this)}/>
            </div>
        )
    }

    componentDidMount(){

    }

    handleLineIdChange(){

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